# Recipe Format Skill

Convert recipes to Jeremy's personal recipe card format.

## Format Specification

The recipe card is a **landscape-oriented, printable format** with:

### Layout
- Two-column layout for print efficiency
- **Left column**: Ingredients with checkboxes
- **Right column**: Numbered instructions
- **Header**: Title, description, and metadata (servings, prep/cook/total time)
- **Footer**: Notes and source URL

### Typography
- **Title**: 26pt bold, black
- **Section titles**: 13pt bold, uppercase, letter-spacing 1.5px
- **Body text**: 11pt regular
- **Meta labels**: 10pt, gray

### Visual Elements
- Checkbox squares (☐) before each ingredient
- Numbered circles before each instruction step
- Dotted lines separating ingredients
- Solid border under header (3px)
- Thin border above footer (1px)

### Required Fields
1. **title** - Recipe name (required)
2. **ingredients** - List of ingredients with measurements (required)
3. **instructions** - Numbered steps (required)

### Optional Fields
- **description** - Brief summary (italic)
- **servings** - Yield (e.g., "4 servings", "12 cookies")
- **prep_time** - Preparation time (e.g., "15 min")
- **cook_time** - Cooking time (e.g., "30 min")
- **total_time** - Total time (e.g., "45 min")
- **notes** - Tips, variations, storage info
- **source_url** - Original recipe source
- **tags** - Categories (e.g., ["vegetarian", "quick", "dessert"])

## Example Output

```
═══════════════════════════════════════════════════════════════════
                    CLASSIC CHOCOLATE CHIP COOKIES
   Makes about 24 cookies perfect for sharing with friends
───────────────────────────────────────────────────────────────────
Servings: 24 cookies    Prep: 15 min    Cook: 12 min    Total: 27 min
═══════════════════════════════════════════════════════════════════

INGREDIENTS                      │ INSTRUCTIONS
─────────────────────────────────│──────────────────────────────────
☐ 2 1/4 cups all-purpose flour   │ 1. Preheat oven to 375°F
☐ 1 tsp baking soda              │ 2. Mix flour, baking soda, and
☐ 1 tsp salt                     │    salt in bowl
☐ 1 cup butter, softened         │ 3. Beat butter, sugars, and
☐ 3/4 cup granulated sugar       │    vanilla until creamy
☐ 3/4 cup brown sugar            │ 4. Add eggs, beating well
☐ 2 large eggs                   │ 5. Gradually blend in flour
☐ 1 tsp vanilla extract          │    mixture
☐ 2 cups chocolate chips         │ 6. Stir in chocolate chips
                                 │ 7. Drop rounded tablespoons onto
                                 │    ungreased baking sheets
                                 │ 8. Bake 9-11 minutes until
                                 │    golden brown
                                 │ 9. Cool on baking sheet 2 min
                                 │ 10. Transfer to wire rack
───────────────────────────────────────────────────────────────────
Notes: Store in airtight container for up to 1 week. Dough can be
       refrigerated overnight for thicker cookies.

Source: https://example.com/chocolate-chip-cookies
═══════════════════════════════════════════════════════════════════
```

## Usage

When converting a recipe to this format:

1. **Extract the title** - Use the main recipe name, capitalize appropriately
2. **Parse ingredients** - Each ingredient on its own line with measurement first
3. **Number instructions** - Break into clear, sequential steps
4. **Capture metadata** - Look for servings, times, and source
5. **Preserve notes** - Include any tips or variations from the original

## Template Variables

For the HTML/PDF template, use these Jinja2 variables:

```jinja2
{{ recipe.title }}
{{ recipe.description }}
{{ recipe.servings }}
{{ recipe.prep_time }}
{{ recipe.cook_time }}
{{ recipe.total_time }}
{% for ingredient in recipe.ingredients %}
  {{ ingredient }}
{% endfor %}
{% for step in recipe.instructions %}
  {{ step }}
{% endfor %}
{{ recipe.notes }}
{{ recipe.source_url }}
```
