## Content Explorer for Etch 2.4.1

- Load up to 200 content records or terms per discovery request, while assembling the complete Site map.
- Read one lookahead record to detect completion without an empty follow-up request at exact batch boundaries.
- Keep cursor caches separate by batch size and preserve cross-batch links, hierarchy, and permission filtering.

Verified on flyingw.press: four discovery requests instead of seven, with the full map preserved. Two measured runs took 9.0–9.6 seconds versus the earlier 10.7–11.1 seconds; timing varies by site and server load.
