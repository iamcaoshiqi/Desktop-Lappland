"""Extract native-resolution posters and full-motion bounds (ffmpeg and Pillow)."""

import concurrent.futures
import io
import json
import pathlib
import re
import subprocess

from PIL import Image


ROOT = pathlib.Path(__file__).resolve().parent.parent
RESOURCES = ROOT / '资源'
ACTIONS = {'relax': 'Relax', 'sit': 'Sit', 'sleep': 'Sleep', 'interact': 'Interact'}


def generate(job):
    operator_id, action, video = job
    probe = subprocess.run(
        ['ffprobe', '-v', 'error', '-select_streams', 'v:0',
         '-show_entries', 'stream=codec_name,width,height', '-of', 'json', str(video)],
        capture_output=True, check=True,
    )
    stream = json.loads(probe.stdout)['streams'][0]
    decoder = {'vp8': 'libvpx', 'vp9': 'libvpx-vp9'}[stream['codec_name']]
    # Scan every frame so swinging weapons/effects stay inside a stable viewport.
    scan = subprocess.run(
        ['ffmpeg', '-hide_banner', '-nostats', '-c:v', decoder, '-i', str(video),
         '-vf', 'alphaextract,bbox=min_val=24', '-an', '-f', 'null', '-'],
        capture_output=True, check=True,
    )
    boxes = [tuple(map(int, match)) for match in re.findall(
        r'x1:(\d+) x2:(\d+) y1:(\d+) y2:(\d+)', scan.stderr.decode())]
    if not boxes:
        raise ValueError(f'No visible character in {video}')
    left = max(0, min(box[0] for box in boxes) - 4)
    right = min(stream['width'], max(box[1] for box in boxes) + 5)
    top = max(0, min(box[2] for box in boxes) - 4)
    bottom = min(stream['height'], max(box[3] for box in boxes) + 5)
    frame = subprocess.run(
        ['ffmpeg', '-v', 'error', '-c:v', decoder, '-i', str(video),
         '-frames:v', '1', '-pix_fmt', 'rgba', '-f', 'image2pipe', '-vcodec', 'png', '-'],
        capture_output=True, check=True,
    )
    image = Image.open(io.BytesIO(frame.stdout)).convert('RGBA')
    # Match the live video's viewport. Preserve original pixels and alpha rather
    # than resampling once here and again for the display's pixel density.
    image = image.crop((left, top, right, bottom))
    output = RESOURCES / 'UI' / '动作' / operator_id / f'{action}.png'
    output.parent.mkdir(parents=True, exist_ok=True)
    image.save(output)
    return operator_id, action, {
        'videoWidth': stream['width'], 'videoHeight': stream['height'],
        'left': left, 'top': top, 'width': right - left, 'height': bottom - top,
    }


if __name__ == '__main__':
    entries = json.loads((ROOT / 'src/data/operator-catalog.json').read_text())['entries']
    directories = {directory.name.lower(): directory for directory in RESOURCES.iterdir() if directory.is_dir()}
    jobs = []
    for entry in entries:
        directory = RESOURCES / entry['id']
        if not directory.is_dir():
            directory = directories[entry['id']]
        skin = '默认' if entry['skin'] == 'default' else entry['skin']
        for action, label in ACTIONS.items():
            video = directory / f"{entry['name']}-{skin}-基建-{label}-x1.webm"
            if not video.is_file() or not video.stat().st_size:
                raise ValueError(f'Missing or empty video: {video}')
            jobs.append((entry['id'], action, video))
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        outputs = list(pool.map(generate, jobs))
    layouts = {}
    for operator_id, action, layout in outputs:
        layouts.setdefault(operator_id, {})[action] = layout
    (ROOT / 'src/data/action-preview-layout.json').write_text(
        json.dumps(layouts, indent=2) + '\n')
    print(f'Generated {len(outputs)} native-resolution posters and full-motion bounds; source videos unchanged.')
