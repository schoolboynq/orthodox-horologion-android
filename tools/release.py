"""Run from a clean checkout on the original signing machine. Requires Python 3.10+."""
import argparse
import hashlib
import os
from pathlib import Path
import re
import subprocess
import tempfile

REPO = "schoolboynq/orthodox-horologion-android"
CERT = "12d512593f951861d40a2e004708b91529516e67aa6d4252b81dcccc7b72689e"
TAG = "v1.2.0"
FILE = "Orthodox-Horologion-1.2.0.apk"


def output(*cmd):
    return subprocess.check_output(cmd, text=True, encoding="utf-8").strip()


def verify(apk, tools):
    badging = output(tools / ("aapt.exe" if os.name == "nt" else "aapt"), "dump", "badging", apk)
    if not badging.startswith("package: name='io.horologion.offline' versionCode='4' versionName='1.2.0'") or "android.permission.INTERNET" in badging:
        raise SystemExit("Unexpected Android identity, version or network permission.")
    certs = output("java", "-jar", tools / "lib/apksigner.jar", "verify", "--print-certs", apk)
    if re.findall(r"^Signer #\d+ certificate SHA-256 digest: (\w+)", certs, re.M) != [CERT]:
        raise SystemExit("The signer differs from the v1.0.1 release. Publication stopped.")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("keystore", type=Path)
    parser.add_argument("--alias")
    parser.add_argument("--publish", action="store_true")
    args = parser.parse_args()
    if not args.keystore.is_file():
        parser.error("Select the original Android keystore.")
    tools = Path(os.environ["ANDROID_HOME"]) / "build-tools/35.0.0"
    if output("git", "status", "--porcelain"):
        raise SystemExit("Use a clean release checkout.")
    head = output("git", "rev-parse", "HEAD")
    if args.publish and output("gh", "api", "repos/"+REPO+"/commits/main", "--jq", ".sha") != head:
        raise SystemExit("Build the current main commit.")
    subprocess.run(["node", "tests/reader.cjs"], check=True)
    subprocess.run(["gradlew.bat" if os.name=="nt" else "./gradlew", "clean", "assembleRelease", "lintRelease"],check=True)
    unsigned = Path("app/build/outputs/apk/release/app-release-unsigned.apk")
    dst = Path("dist")
    dst.mkdir(exist_ok=True)
    apk = dst / FILE
    with tempfile.TemporaryDirectory() as tmp:
        signed = Path(tmp) / FILE
        command = ["java","-jar",tools / "lib/apksigner.jar","sign","--ks",args.keystore]
        if args.alias:
            command.extend(["--ks-key-alias",args.alias])
        # apksigner prompts locally. Never pass passwords through command-line arguments.
        subprocess.run(command+["--out",signed,unsigned],check=True)
        verify(signed,tools)
        apk.write_bytes(signed.read_bytes())
    checksum = dst / (FILE+".sha256")
    checksum.write_text(hashlib.sha256(apk.read_bytes()).hexdigest()+"  "+FILE+"\n",encoding="ascii")
    if args.publish:
        subprocess.run(["gh","release","create",TAG,apk,checksum,"--repo",REPO,"--target",head,
                        "--title","Orthodox Horologion 1.2.0","--notes",
                        "Offline Menaion for every fixed date, Brenton Psalter, KJV readings through 2046 and reader-service updates. See MENAION.md for sources and coverage."],check=True)
        with tempfile.TemporaryDirectory() as tmp:
            subprocess.run(["gh","release","download",TAG,"--repo",REPO,"--dir",tmp],check=True)
            for asset in (apk,checksum):
                if (Path(tmp)/asset.name).read_bytes()!=asset.read_bytes():
                    raise SystemExit("Published bytes differ from verified release.")
            print("Verified both GitHub release assets.")


if __name__ == "__main__":
    main()
