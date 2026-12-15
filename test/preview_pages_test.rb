require "minitest/autorun"

class PreviewPagesTest < Minitest::Test
  PAGINAS = %w[catalogo presupuesto archivos preguntas pedido].freeze

  def test_keeps_the_new_pages_out_of_the_search_engines
    PAGINAS.each do |pagina|
      assert_includes leer(pagina), '<meta name="robots" content="noindex">'
    end
  end

  def test_marks_every_new_page_as_a_preview
    PAGINAS.each do |pagina|
      assert_includes leer(pagina), '<p class="aviso">Vista previa'
    end
  end

  def test_hands_the_quote_over_to_whatsapp_instead_of_pricing_it
    assert_includes script, "pesos(item.precio)"
    refute_match(/precio\s*[*\/+-]/, script)
    refute_match(/cantidad\s*[*]/, script)
  end

  def test_builds_the_catalogue_from_the_price_list_data
    datos = File.read(File.expand_path("../assets/js/catalogo-datos.js", __dir__))

    assert_match(/\Awindow\.CATALOGO = \[/, datos.lines.drop(1).join)
    assert_includes script, "window.CATALOGO"
  end

  private

  def leer(pagina)
    File.read(File.expand_path("../#{pagina}.html", __dir__))
  end

  def script
    @script ||= File.read(File.expand_path("../assets/js/preview.js", __dir__))
  end
end
