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


def lesson_links(course, url):
    """Read the JSON emitted by the course reader without running its JavaScript."""
    data = course / 'course.js'
    if not data.is_file():
        return ''
    for line in data.read_text().split('\n'):
        if not line.startswith('const lessons=['):
            continue
        try:
            lessons = json.loads(line.partition('=')[2].rstrip(';'))
        except json.JSONDecodeError:
            continue  # Other readers may use JavaScript instead of JSON.
        if not lessons or not all(isinstance(x, dict) and isinstance(x.get('title'), str)
                                  for x in lessons):
            continue
        items = ''.join(
            f'<li><a href="{url}#{i}">{escape(unescape(lesson["title"]))}</a></li>'
            for i, lesson in enumerate(lessons, 1)
        )
        links = f'<ol>{items}</ol>'
        if course.name == 'CME296-Diffusion':
            links = (f'<p>Stanford · 2026 年春季学期 · {len(lessons)} 讲<br>'
                     '每讲包含中文笔记和原版课件，可按关键词搜索，也可查阅公式推导。</p>'
                     f'{links}<a href="{url}#{len(lessons) + 1}">附录 · 数学基础与公式推导</a>')
        return links
    return ''


def build(source, dest):
    courses = sorted(p for p in source.iterdir()
                     if not p.name.startswith(('.', '_')) and (p / 'index.html').is_file())
    if not courses:
        raise ValueError('No courses found in CourseMuseum')
    dest.mkdir()
    copytree(ROOT / 'images', dest / 'images', ignore=ignore_patterns('.DS_Store'))
    copy2(ROOT / 'stylesheet.css', dest)
    copy2(ROOT / 'index.html', dest)
    copy2(ROOT / 'home.js', dest)
    catalog = []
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
        links = lesson_links(output, url)
        catalog.append(f'<section><h2><a href="{url}">{title}</a></h2>{links}</section>')
        app = output / 'app.js'
        if app.exists():
            js = app.read_text()
            marker = """$('aside').innerHTML='"""
            if marker in js and '← 课程目录' not in js:
                app.write_text(js.replace(marker, marker + '<a href="../">← 课程目录</a>', 1))
    template = (ROOT / 'scripts/catalog.html').read_text()
    (dest / 'courses/index.html').write_text(template.replace('<!-- courses -->', '\n'.join(catalog)))


if __name__ == '__main__':
    build(Path(sys.argv[1]), Path(sys.argv[2]))
