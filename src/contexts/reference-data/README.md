# reference-data

This bounded context owns simple reference data such as tax rates.

It follows the same hexagonal architecture as Billing with domain entities,
application use cases, Mongoose adapters and HTTP presentation.

HTTP routes are protected by the shared Bearer authentication middleware.
