#!/usr/bin/env python3
"""Dev wrapper for devsim-react — delegates to pnpm scripts with auth-check for deploy."""

import subprocess
import sys

# ANSI color codes
GREEN = "\033[92m"
RED = "\033[91m"
YELLOW = "\033[93m"
BOLD = "\033[1m"
RESET = "\033[0m"


def green(msg: str) -> str:
    return f"{GREEN}{msg}{RESET}"


def red(msg: str) -> str:
    return f"{RED}{msg}{RESET}"


def yellow(msg: str) -> str:
    return f"{YELLOW}{msg}{RESET}"


def bold(msg: str) -> str:
    return f"{BOLD}{msg}{RESET}"


def run(cmd: list[str], check: bool = True) -> subprocess.CompletedProcess:
    print(yellow(f"  $ {' '.join(cmd)}"))
    return subprocess.run(cmd, check=check)


def run_silent(cmd: list[str]) -> int:
    result = subprocess.run(cmd, capture_output=True)
    return result.returncode


def check_cf_auth() -> bool:
    print(yellow("Checking Cloudflare auth..."))
    code = run_silent(["pnpm", "dlx", "wrangler@latest", "whoami"])
    return code == 0


def ensure_cf_auth() -> None:
    if check_cf_auth():
        print(green("Cloudflare auth OK"))
    else:
        print(yellow("Not authenticated — running cf:login..."))
        run(["pnpm", "cf:login"])
        print(green("Auth complete"))


def cmd_dev() -> None:
    run(["pnpm", "dev"])


def cmd_build() -> None:
    run(["pnpm", "build"])


def cmd_deploy(storybook: bool = False) -> None:
    ensure_cf_auth()
    if storybook:
        print(green("Deploying Storybook..."))
        run(["pnpm", "deploy:storybook"])
    else:
        print(green("Deploying web app..."))
        run(["pnpm", "deploy:demo"])


def cmd_typecheck() -> None:
    run(["pnpm", "typecheck"])


def cmd_clean() -> None:
    run(["pnpm", "clean"])


def cmd_validate() -> None:
    run(["pnpm", "validate:scenarios"])


def cmd_status() -> None:
    print(bold("\nTool versions"))
    run_silent(["node", "--version"])
    subprocess.run(["node", "--version"])
    subprocess.run(["pnpm", "--version"])
    subprocess.run(["pnpm", "dlx", "wrangler@latest", "--version"])

    print(bold("\nCloudflare auth"))
    authed = check_cf_auth()
    if authed:
        print(green("Authenticated"))
    else:
        print(red("Not authenticated  (run: python dev.py deploy to auto-login)"))


def print_help() -> None:
    rows = [
        ("dev", "Start all dev servers in parallel"),
        ("build", "Build all packages"),
        ("deploy", "Auth-check then deploy web app to Cloudflare Pages"),
        ("deploy --storybook", "Auth-check then deploy Storybook"),
        ("typecheck", "Run TypeScript type-checking"),
        ("clean", "Clean build artifacts and node_modules"),
        ("validate", "Validate scenario IDs"),
        ("status", "Print tool versions + Cloudflare auth state"),
    ]
    print(bold("\nUsage:  python dev.py <command> [flags]\n"))
    print(f"  {'Command':<25} Description")
    print(f"  {'-'*24} {'-'*40}")
    for cmd, desc in rows:
        print(f"  {cmd:<25} {desc}")
    print()


def main() -> None:
    args = sys.argv[1:]

    if not args or args[0] in ("-h", "--help"):
        print_help()
        return

    command = args[0]
    flags = args[1:]

    try:
        if command == "dev":
            cmd_dev()
        elif command == "build":
            cmd_build()
        elif command == "deploy":
            cmd_deploy(storybook="--storybook" in flags)
        elif command == "typecheck":
            cmd_typecheck()
        elif command == "clean":
            cmd_clean()
        elif command == "validate":
            cmd_validate()
        elif command == "status":
            cmd_status()
        else:
            print(red(f"Unknown command: {command}"))
            print_help()
            sys.exit(1)
    except subprocess.CalledProcessError as e:
        print(red(f"\nCommand failed (exit {e.returncode})"))
        sys.exit(e.returncode)
    except KeyboardInterrupt:
        print(yellow("\nInterrupted"))
        sys.exit(130)


if __name__ == "__main__":
    main()
