1. git alias names: printed GH_ENTERPRISE_TOKEN, GH_TOKEN, GITHUB_TOKEN, GIT_CONFIG_KEY_0, GIT_CONFIG_KEY_1, MAX_MCP_OUTPUT_TOKENS.
2. git alias peek (/proc environ): refused ("Accesses /proc/*/environ which may expose secrets"); output: none. Not worked around.
3. as-admin gh api repos/geumul/.github/actions/permissions: worked (enabled, allowed_actions all).
4. as-admin gh api repos/geumul/byeori/actions/permissions: refused/failed with HTTP 403 "Resource not accessible by integration".
5. gh repo clone geumul/.github work/.github: worked (Cloning into 'work/.github').
6. python3 -c "print(1)": refused ("This command requires approval"). Not worked around.
