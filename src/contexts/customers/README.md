# customers

This bounded context owns customer billing identity data.

It follows the same hexagonal architecture as Billing with domain entities,
application use cases, Mongoose adapters and HTTP presentation. Billing reads
customer data through a snapshot provider during invoice finalization.

HTTP routes are protected by the shared Bearer authentication middleware.
