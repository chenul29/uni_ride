import json
import sys
import textwrap
from pathlib import Path

import numpy as np
from moviepy.editor import ImageClip, VideoFileClip, concatenate_videoclips
from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]
REPORT = ROOT / "test-results" / "results.json"
OUTPUT = ROOT / "Playwright-Full-Report.mp4"
WIDTH, HEIGHT = 1280, 720
TITLE_SECONDS = 3


def load_font(size: int) -> ImageFont.ImageFont:
    candidates = (
        Path("C:/Windows/Fonts/arial.ttf"),
        Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"),
    )
    for path in candidates:
        if path.is_file():
            return ImageFont.truetype(str(path), size)
    return ImageFont.load_default()


def make_title(title: str, status: str, number: int) -> Image.Image:
    image = Image.new("RGB", (WIDTH, HEIGHT), "#101827")
    draw = ImageDraw.Draw(image)
    heading_font = load_font(28)
    title_font = load_font(42)
    status_font = load_font(32)

    draw.text((80, 150), "PLAYWRIGHT TEST REPORT", fill="white", font=heading_font)
    draw.text((80, 220), f"TEST {number:02d}", fill="#94A3B8", font=heading_font)

    lines = textwrap.wrap(title, width=44) or ["Untitled test"]
    for line_number, line in enumerate(lines[:3]):
        draw.text(
            (80, 300 + line_number * 56),
            line,
            fill="white",
            font=title_font,
        )

    status_color = "#22C55E" if status == "passed" else "#EF4444"
    draw.text((80, 500), status.upper(), fill=status_color, font=status_font)
    return image


def iter_specs(suite: dict):
    yield from suite.get("specs", [])
    for child_suite in suite.get("suites", []):
        yield from iter_specs(child_suite)


def report_videos(report: dict):
    seen_paths: set[Path] = set()
    for suite in report.get("suites", []):
        for spec in iter_specs(suite):
            for test in spec.get("tests", []):
                results = test.get("results", [])
                if not results:
                    continue

                result = results[-1]
                video_path = next(
                    (
                        attachment.get("path")
                        for attachment in result.get("attachments", [])
                        if attachment.get("path")
                        and (
                            attachment.get("contentType") == "video/webm"
                            or attachment.get("name") == "video"
                        )
                    ),
                    None,
                )
                if not video_path:
                    continue

                path = Path(video_path)
                if not path.is_absolute():
                    path = ROOT / path
                path = path.resolve()
                if path.is_file() and path not in seen_paths:
                    seen_paths.add(path)
                    yield spec.get("title", "Untitled test"), result.get(
                        "status", "unknown"
                    ), path


def resize_video(video: VideoFileClip, scale: float) -> VideoFileClip:
    width = max(1, round(video.w * scale))
    height = max(1, round(video.h * scale))
    return video.fl_image(
        lambda frame: np.asarray(
            Image.fromarray(frame).resize(
                (width, height),
                resample=Image.Resampling.LANCZOS,
            )
        )
    )


def main() -> int:
    if not REPORT.is_file():
        print(
            f"Playwright JSON report not found: {REPORT}\n"
            "Run `npx playwright test` first.",
            file=sys.stderr,
        )
        return 1

    with REPORT.open("r", encoding="utf-8") as file:
        report = json.load(file)

    clips = []
    source_videos = []
    try:
        for number, (title, status, video_path) in enumerate(
            report_videos(report), start=1
        ):
            print(f"Adding test {number}: {title} ({status})")
            title_clip = ImageClip(
                np.asarray(make_title(title, status, number))
            ).set_duration(TITLE_SECONDS)
            video = VideoFileClip(str(video_path))
            source_videos.append(video)

            scale = min(WIDTH / video.w, HEIGHT / video.h)
            video = resize_video(video, scale)
            video = video.on_color(
                size=(WIDTH, HEIGHT),
                color=(16, 24, 39),
                pos=("center", "center"),
            )
            clips.extend((title_clip, video))

        if not clips:
            print("No Playwright test videos were found in the JSON report.")
            return 1

        final_video = concatenate_videoclips(clips, method="compose")
        try:
            final_video.write_videofile(
                str(OUTPUT),
                fps=24,
                codec="libx264",
                audio_codec="aac",
            )
        finally:
            final_video.close()

        print(f"Created: {OUTPUT}")
        return 0
    finally:
        for clip in clips:
            clip.close()
        for video in source_videos:
            video.close()


if __name__ == "__main__":
    raise SystemExit(main())
