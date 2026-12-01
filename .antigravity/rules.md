# Security Skills & Constraints
* Never concatenate raw strings into database queries. Always use the ORM or parameterized queries.
* All incoming API request bodies must be validated with Zod (or equivalent) before processing.
* Any new UI component displaying sensitive user data must be wrapped in the `ClickToReveal` component.
