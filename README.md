# dsh-elastic-shield

Zero-token Elasticsearch & OpenSearch query security auditor: flags raw req.body forwarded straight into ES DSL body/query, concatenated Painless script.source strings, unbounded size >= 10000 deep pagination, leading wildcard *term* DoS queries, and cleartext http:// cluster clients without TLS/auth, plus a safe ES query & pagination builder.

Built for **DeepSeek Harness (`dsh`)**: zero npm dependencies, zero LLM tokens, owner-only API routes.

## Agent tools

- `elastic_shield_scan`: Scan JS/TS and Python Elasticsearch/OpenSearch code for raw DSL injection, Painless script concatenation, oversized size limits, leading wildcard DoS, and plaintext HTTP clients.
- `elastic_shield_generate_query`: Generate zero-dep allowlisted Elasticsearch DSL query builder & bounded pagination helper from 'fields=title,body maxSize=50'.

## Develop

```bash
npm run check
```

## License

MIT
