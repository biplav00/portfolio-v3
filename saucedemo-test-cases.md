# SauceDemo (Swag Labs) — Test Cases

**App under test:** https://www.saucedemo.com

**Users:** `standard_user`, `locked_out_user`, `problem_user`, `performance_glitch_user`, `error_user`, `visual_user`
**Password (all):** `secret_sauce`

---

## Login

| ID | Test Case Name | Steps | Expected |
|----|----------------|-------|----------|
| LOGIN-01 | Verify a valid user can log in successfully | Enter `standard_user` / `secret_sauce`, click Login | Redirects to `/inventory.html`, 6 products shown |
| LOGIN-02 | Verify a locked-out user is blocked from logging in | Login as `locked_out_user` | Error: "Sorry, this user has been locked out." |
| LOGIN-03 | Verify login fails with an incorrect password | `standard_user` / `wrong` | Error: "Username and password do not match…" |
| LOGIN-04 | Verify login is rejected when the username is empty | Leave username blank, click Login | Error: "Username is required" |
| LOGIN-05 | Verify login is rejected when the password is empty | Username only, click Login | Error: "Password is required" |
| LOGIN-06 | Verify the login error message can be dismissed | Trigger an error, click the ✕ on the field | Error message dismissed |
| LOGIN-07 | Verify protected pages are inaccessible without authentication | Navigate to `/inventory.html` while logged out | Error: "…you can only access '/inventory.html' when logged in." |

## Inventory / Products

| ID | Test Case Name | Steps | Expected |
|----|----------------|-------|----------|
| INV-01 | Verify all six products render with image, name, price, and button | Login as standard_user | 6 items, each with image, name, price, Add-to-cart |
| INV-02 | Verify a product can be added to the cart from the inventory page | Click "Add to cart" on an item | Button toggles to "Remove", cart badge = 1 |
| INV-03 | Verify a product can be removed from the cart on the inventory page | Click "Remove" | Button reverts, badge decrements |
| INV-04 | Verify products can be sorted by name A→Z and Z→A | Use sort dropdown | Names ordered ascending / descending |
| INV-05 | Verify products can be sorted by price low→high and high→low | Use sort dropdown | Prices ordered correctly |
| INV-06 | Verify the product detail page shows correct information | Click a product name | Detail page with matching name, price, description |
| INV-07 | Verify a product can be added to the cart from the detail page | Add to cart on detail view | Badge updates; reflected on inventory list |

## Cart

| ID | Test Case Name | Steps | Expected |
|----|----------------|-------|----------|
| CART-01 | Verify added items appear in the cart with correct quantity and price | Add items, click cart icon | `/cart.html` lists added items with correct qty/price |
| CART-02 | Verify an item can be removed from within the cart | Click Remove on a line | Item removed, badge updates |
| CART-03 | Verify "Continue Shopping" returns the user to the inventory page | Click "Continue Shopping" | Returns to inventory |
| CART-04 | Verify the cart count persists across page navigation | Add item, visit detail, return | Badge count retained |

## Checkout

| ID | Test Case Name | Steps | Expected |
|----|----------------|-------|----------|
| CO-01 | Verify a user can complete checkout successfully (happy path) | Cart → Checkout → fill First/Last/Zip → Continue → Finish | "Thank you for your order!" + confirmation image |
| CO-02 | Verify checkout is blocked when the first name is missing | Continue with blank first name | Error: "First Name is required" |
| CO-03 | Verify checkout is blocked when the last name is missing | Blank last name | Error: "Last Name is required" |
| CO-04 | Verify checkout is blocked when the postal code is missing | Blank zip | Error: "Postal Code is required" |
| CO-05 | Verify the order summary calculates item total, tax, and total correctly | Reach overview step | Item total + 8% tax = total displayed correctly |
| CO-06 | Verify checkout can be cancelled at each step | Click Cancel on step one/two | Returns to cart / inventory |
| CO-07 | Verify "Back Home" after an order returns to inventory with an empty cart | Click "Back Home" on confirmation | Returns to inventory, cart empty |

## Menu / Session

| ID | Test Case Name | Steps | Expected |
|----|----------------|-------|----------|
| NAV-01 | Verify a logged-in user can log out via the menu | Hamburger menu → Logout | Returns to login page |
| NAV-02 | Verify "Reset App State" clears the cart and resets buttons | Add items → menu → Reset App State | Cart cleared, buttons reset |
| NAV-03 | Verify footer social links open the correct external profiles | Click Twitter/Facebook/LinkedIn footer links | Open correct external profiles |

## Special-user (known defect) cases

| ID | Test Case Name | Steps | Expected |
|----|----------------|-------|----------|
| BUG-01 | Verify problem_user exhibits the duplicate product-image defect | Login as `problem_user` | All product images identical (dog) — documents the defect |
| BUG-02 | Verify performance_glitch_user experiences delayed page loads | Login as `performance_glitch_user` | Page load noticeably delayed (perf test) |
| BUG-03 | Verify error_user and visual_user surface injected functional/visual defects | Exercise checkout/sort | Surfaces injected functional/visual defects |
