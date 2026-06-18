# companies

This bounded context owns issuing company legal identity data.

It follows the same hexagonal architecture as Billing with domain entities,
application use cases, Mongoose adapters and HTTP presentation. Billing reads
company and legal data through snapshot providers during invoice finalization.

HTTP routes are protected by the shared Bearer authentication middleware.
