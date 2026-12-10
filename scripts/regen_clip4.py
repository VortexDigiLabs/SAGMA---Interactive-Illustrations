import os
import json
import urllib.request
import subprocess

PORTAL = r"C:\Users\PC 1\Desktop\SAGMA - Interactive Content\sagma-portal"

api_key = ""
with open(os.path.join(PORTAL, ".env"), "r", encoding="utf-8-sig") as f:
    for line in f:
        s = line.strip()
        if s.startswith("ELEVENLABS_API_KEY="):
            api_key = s.split("=", 1)[1].strip().strip('"').strip("'")

with open(os.path.join(PORTAL, "scripts", "sagmaVoices.json"), "r", encoding="utf-8") as f:
    cfg = json.load(f)

v = cfg["approved_voices"]["caleb_millstone"]
if v["voice_id"] in cfg.get("banned_voice_ids", []):
    raise RuntimeError(f"Refusing to use banned Voice ID: {v['voice_id']}")

text = (
    "Number four shows the Cleaned Product Flow. Because the fluidized white maize kernels float on "
    "the air cushion without touching the vibrating mesh, gravity pulls the clean layer smoothly "
    "downhill, gliding right over the heavy stones below, into the lower-left discharge chute, "
    "safe for the First Break roller mills."
)

raw_mp3 = os.path.join(PORTAL, "public", "audio", "raw_04_thabo_cleanflow.mp3")
out_mp3 = os.path.join(PORTAL, "public", "audio", "04_thabo_cleanflow.mp3")

req = urllib.request.Request(
    f"https://api.elevenlabs.io/v1/text-to-speech/{v['voice_id']}",
    data=json.dumps({
        "text": text,
        "model_id": cfg["model_id"],
        "voice_settings": {"stability": v["stability"], "similarity_boost": v["similarity_boost"]}
    }).encode("utf-8"),
    headers={"xi-api-key": api_key, "Content-Type": "application/json", "Accept": "audio/mpeg"}
)
with urllib.request.urlopen(req, timeout=45) as resp:
    with open(raw_mp3, "wb") as out:
        out.write(resp.read())

subprocess.run([
    "ffmpeg", "-y", "-i", raw_mp3,
    "-af", "apad=pad_dur=0.5",
    "-codec:a", "libmp3lame", "-qscale:a", "3", out_mp3
], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
os.remove(raw_mp3)
print("Regenerated 04_thabo_cleanflow.mp3 using approved SA Male Voice ID:", v["voice_id"], os.path.getsize(out_mp3), "bytes")
