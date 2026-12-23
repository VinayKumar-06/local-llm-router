# Contributing to Local LLM Router

Start with a small change and one reproducible example. Include the prompt, expected tier and threshold. Mock generation requests in tests.

## Check your changes

After following the [setup guide](README.md), run the following from the project root.

```sh
npm run lint
npm run build
npm test
```

Check the route command without Ollama before testing a live chat.

Open a pull request with the expected result, actual result, commands run and any checks you skipped. Remove private information from logs and screenshots. See [security reporting](SECURITY.md).
