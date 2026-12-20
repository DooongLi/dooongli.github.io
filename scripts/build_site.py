"""Build a static Pages artifact from a separate CourseMuseum checkout."""
from html import escape, unescape
import json
from html.parser import HTMLParser
from pathlib import Path
from shutil import copytree, copy2, ignore_patterns
import sys
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]


class Title(HTMLParser):
    def __init__(self):
        super().__init__()
        self.active = False
        self.title = ''

    def handle_starttag(self, tag, attrs):
        self.active = tag == 'title'

    def handle_endtag(self, tag):
        self.active = False

    def handle_data(self, data):
        if self.active:
            self.title += data


def render(dest, name, entries):
    template = (ROOT / name).read_text()
    before, rest = template.split('<!-- courses:start -->')
    _, after = rest.split('<!-- courses:end -->')
    (dest / name).write_text(before + '\n'.join(entries) + after)


def lesson_links(course, url):
    """Read the JSON emitted by the course reader without running its JavaScript."""
    data = course / 'course.js'
    if not data.is_file():
        return ''
    lines = data.read_text().split('\n')
    if not lines[0].startswith('const meta={') or not any(line.startswith('const decks=[') for line in lines):
        return ''
    for line in lines:
        if line.startswith('const lessons=['):
            lessons = json.loads(line.partition('=')[2].rstrip(';'))
            items = ''.join(
                f'<li><a href="{url}#{i}">{escape(unescape(lesson["title"]))}</a></li>'
                for i, lesson in enumerate(lessons, 1)
            )
            return f'<ol>{items}</ol>'
    return ''


def build(source, dest):
    courses = sorted(p for p in source.iterdir()
                     if not p.name.startswith(('.', '_')) and (p / 'index.html').is_file())
    if not courses:
        raise ValueError('No courses found in CourseMuseum')
    dest.mkdir()
    copytree(ROOT / 'images', dest / 'images', ignore=ignore_patterns('.DS_Store'))
    copy2(ROOT / 'stylesheet.css', dest)
    home, catalog = [], []
    for course in courses:
        if course.is_symlink() or any(p.is_symlink() for p in course.rglob('*')):
            raise ValueError(f'Symlink in {course}')
        output = dest / 'courses' / course.name
        excluded = ['.*']
        if course.name == 'CME296-Diffusion':
            excluded.extend(['scripts', 'notes.txt', 'appendix.txt', 'walkthroughs.txt'])
        elif course.name == 'CS25-Transformers':
            # The reader is compiled at the course root. assets/index.html is a template.
            excluded.extend(['assets', 'scripts', 'source', 'original'])
        copytree(course, output, ignore=ignore_patterns(*excluded))
        parser = Title()
        parser.feed((output / 'index.html').read_text())
        title = escape(' '.join(parser.title.split()) or course.name)
        url = quote(course.name) + '/'
        home.append(f'<p><a href="courses/{url}"><strong>{title}</strong></a></p>')
        if course.name == 'CME296-Diffusion':
            template = (ROOT / 'courses/index.html').read_text()
            details = template.split('<!-- courses:start -->')[1].split('<!-- courses:end -->')[0]
            catalog.append(details.replace('CME 296 · 扩散模型与大型视觉模型', title))
        else:
            links = lesson_links(output, url)
            catalog.append(f'<section><h2><a href="{url}">{title}</a></h2>{links}</section>')
        app = output / 'app.js'
        if app.exists():
            js = app.read_text()
            marker = """$('aside').innerHTML='"""
            if marker in js and '← 课程目录' not in js:
                app.write_text(js.replace(marker, marker + '<a href="../">← 课程目录</a>', 1))
    render(dest, 'index.html', home)
    render(dest, 'courses/index.html', catalog)


if __name__ == '__main__':
    build(Path(sys.argv[1]), Path(sys.argv[2]))
