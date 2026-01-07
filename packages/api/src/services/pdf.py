from pathlib import Path

from jinja2 import Environment, FileSystemLoader


class PDFService:
    """Service for generating PDF recipe cards."""

    def __init__(self):
        template_dir = Path(__file__).parent.parent / "templates"
        template_dir.mkdir(exist_ok=True)
        self.env = Environment(loader=FileSystemLoader(template_dir))

    def generate_pdf(self, recipe: dict) -> bytes:
        """Generate landscape PDF recipe card."""
        try:
            from weasyprint import CSS, HTML
        except ImportError:
            raise RuntimeError(
                "weasyprint not installed. Install with: pip install weasyprint"
            )

        template = self.env.get_template("recipe_card.html")
        html_content = template.render(recipe=recipe)

        # Landscape orientation, letter size
        css = CSS(
            string="""
            @page {
                size: letter landscape;
                margin: 0.5in;
            }
        """
        )

        pdf_bytes = HTML(string=html_content).write_pdf(stylesheets=[css])
        return pdf_bytes

    def generate_html(self, recipe: dict) -> str:
        """Generate HTML for print preview."""
        template = self.env.get_template("recipe_card.html")
        return template.render(recipe=recipe)


pdf_service = PDFService()
