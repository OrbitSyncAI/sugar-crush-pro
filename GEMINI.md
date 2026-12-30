# GEMINI.md — Sugar Crush Pro Rules & Conventions

- **Owner / Copyright**: `© 2026–2027 Sohel (Bathuwa Khas, District Raebareli, UP – 229001, India)`
- **Repo (PUBLIC)**: `https://github.com/OrbitSyncAI/sugar-crush-pro`
- **Save Key**: `sugar_crush_pro_save_v1` (NEVER rename or wipe on updates so player progress is preserved!)
- **Compile Policy**: Both GitHub Actions workflows (`build-android.yml`, `build-ios.yml`) are strictly `workflow_dispatch` — only trigger compiles when the user explicitly requests it.
- **No Reset Progress Button**: Keep progress safe inside Menu.
- **Top 5 Powers Only**: `hammer`, `swap`, `striped`, `wrapped`, `bomb`.
- **Full Lives Rule**: Only show the Full Lives purchase option in Shop when `lives === 0`.
