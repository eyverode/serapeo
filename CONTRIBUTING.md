# Contributing to Serapeo

Thanks for helping out! Bug reports, ideas, fixes and translations are all welcome.

## Issues and questions

- **Bugs, ideas and questions:** [open an issue](https://github.com/eyverode/serapeo/issues/new). For a bug, say what you did, what you expected and what happened, plus your system, your browser and Serapeo's version. The address of a public page where it fails is what helps most.
- Search the [open issues](https://github.com/eyverode/serapeo/issues) first: yours may already be there.
- **Vulnerabilities** do not go in an issue. Report them in private, as the [security policy](SECURITY.md) explains.
- English, Spanish and Chinese are all fine.

The video engine was tested on Linux. Reports from **Windows and macOS** are especially useful, also when it works.

## Before you start on code

- For anything small (a bug, a typo, a translation), go ahead and open a pull request.
- For anything large (a new feature, a new dependency, a change to how something works), open an issue first. That can save you work on something that might not fit.

## Building and checking

There is no build step: load the `extension` folder with **Load unpacked** and press reload in `chrome://extensions` after each change. The unit tests need Node.js and nothing else. They have to pass:

```sh
node --test test/
```

If you touched the engine, run its test with the Python that its installer sets up. On Linux:

```sh
~/.local/share/copal/venv/bin/python test/test_motor.py
```

If you changed the panel or the downloads, run the end-to-end test too. It loads the real extension in Chromium and needs [Playwright](https://playwright.dev/):

```sh
PLAYWRIGHT_DIR=<folder with playwright> node test/e2e.mjs
```

The rest of the scripts are listed in [Building from source](README.md#building-from-source), with what each file of the extension does.

## Writing the change

- **No packages, no framework.** Plain JavaScript for the extension; the Python engine only adds what its installer brings.
- **What a page says is not trusted.** File names are cleaned, only media extensions are kept, and addresses of the internal network are dropped. Text goes in as text, never through `innerHTML`.
- **Nothing leaves the computer.** No server, no analytics. `interceptor.js` copies the answers a site already got and makes no request of its own.
- **Pure functions go in `medios.js`**, with a test in `test/medios.test.mjs`.
- **A new permission** in the manifest needs its reason in the pull request and in the README.
- **Text people see** is in Spanish, short and without technical words.
- **Two editions come from the same code.** `node tienda.mjs` builds `serapeo.zip` and `serapeo-tienda.zip`, the one for the Chrome Web Store, which carries neither the engine nor YouTube. Check that both still make sense.
- **Not accepted:** getting around DRM, uncovering pages a site hides, ignoring an owner who turned downloads off, or reading what an account has no access to.

## Pull requests

- **One pull request, one change.** A fix and an unrelated cleanup are two pull requests.
- **Title:** what changes for the person using it, for example "Instagram: carousels save every photo, not only the first". The same goes for commit messages, in English.
- **Description:** what was wrong or missing, what changed, what you checked and what you could not check. Add "Fixes #13" when it closes an issue, and a picture before and after for anything you can see.
- If it changes what the README says, change `README.md`, `README-ES.md` and `README-ZH.md`. If you do not speak one of them, say so and it will be translated.

## License

By contributing, you agree that your contribution is licensed under the project's [MIT](LICENSE) license. Add only pictures and fonts you may share, with their license and author.
