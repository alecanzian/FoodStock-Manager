# Checkpoint A: claims, context and evidence

## Project

The project is an application that gives the household one organized, central view of its food and household products.

## User

Anyone who keeps track of a shared stock of food or household products. That includes a family, housemates, or a group sharing a space for a while, such as friends on holiday. It also includes a single person who wants a reliable stock view before going shopping, so they don't have to check what's missing at the moment they shop. 

## Scope

### Goals

- Show every product on the main page, each with its current quantity.
- Change the quantity of an existing product by an arbitrary delta, by scanning its barcode and entering the delta in a form.
- Add a new product by scanning a barcode that is not yet on the list, entering its quantity and its name.
- Change the quantity of a listed product by one, using the buttons on its row.
- A change made by one member is visible to all members.
- Lock web interface behind simple user management.

### Non-goals

- Push notifications
- Graphs of food consumption
- Integration with bill scanning to automatically add products to the list.
- Integration with a barcode lookup API to fill in product names automatically
- Integrate OAuth or another authentication API to the REST API backend.

## Uncertainty

The main uncertainty is whether members keep the shared view up to date, meaning they change a quantity every time an item runs out or is bought. Using the app while shopping is not the real problem. Everyone already has a hand or a phone busy with some other reminder. The risk is that the view drifts out of date. Paper lists, post-its and the family WhatsApp group are habits people already have, and we cannot change them directly. We can change how much effort an update takes. If changing a quantity takes one tap, people are more likely to keep the view current. Then the view is worth the effort: they can shop without asking, and they can see what is at home, not only what someone happened to note on the shopping list. The open question is whether that ease is enough to make the small cost of updating every time worth paying.


## Reproducibility

The application is fully reprodubile and you can find all the instructions needed in the README. This way, you'll have a working application you can use in your daily life.
