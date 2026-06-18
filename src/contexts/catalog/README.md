# catalog

This bounded context owns simple product catalog data.

It follows the same hexagonal architecture as Billing with domain entities,
application use cases, Mongoose adapters and HTTP presentation. Billing stores
product references on invoice lines, but invoice line labels, prices and tax
rates remain copied values.

HTTP routes are protected by the shared Bearer authentication middleware.
