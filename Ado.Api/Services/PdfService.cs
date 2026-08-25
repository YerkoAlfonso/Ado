using MigraDoc.DocumentObjectModel;
using MigraDoc.DocumentObjectModel.Tables;
using MigraDoc.DocumentObjectModel.Shapes;
using MigraDoc.Rendering;
using PdfSharp.Fonts;
using Ado.Api.DTOs.Results;
using Ado.Api.Services.Interfaces;

namespace Ado.Api.Services;

public class PdfService : IPdfService
{
    static PdfService()
    {
        GlobalFontSettings.FontResolver = new AdoFontResolver();
    }

    public byte[] GenerateInforme(ResultDetailDto result)
    {
        var document = CreateDocument(result);
        var renderer = new PdfDocumentRenderer { Document = document };
        renderer.RenderDocument();

        using var stream = new MemoryStream();
        renderer.PdfDocument.Save(stream, false);
        return stream.ToArray();
    }

    private static Document CreateDocument(ResultDetailDto result)
    {
        var document = new Document();

        var section = document.AddSection();
        var ps = section.PageSetup;
        ps.PageFormat = PageFormat.A4;
        ps.Orientation = Orientation.Portrait;
        ps.TopMargin = "3.5cm";
        ps.BottomMargin = "2cm";
        ps.LeftMargin = "2cm";
        ps.RightMargin = "2cm";
        ps.HeaderDistance = "0.8cm";
        ps.FooterDistance = "1cm";

        AddHeader(section);

        var title = section.AddParagraph("INFORME DE EVALUACIÓN");
        title.Format.Font.Size = 16;
        title.Format.Font.Bold = true;
        title.Format.Alignment = ParagraphAlignment.Center;
        title.Format.SpaceBefore = "0.5cm";
        title.Format.SpaceAfter = "0.1cm";

        if (!string.IsNullOrEmpty(result.TestName))
        {
            var subtitle = section.AddParagraph(result.TestName);
            subtitle.Format.Font.Size = 11;
            subtitle.Format.Font.Color = Colors.DarkBlue;
            subtitle.Format.Alignment = ParagraphAlignment.Center;
            subtitle.Format.SpaceAfter = "0.6cm";
        }

        AddSectionHeading(section, "1. IDENTIFICACIÓN");
        AddIdentificationTable(section, result);

        AddSectionHeading(section, "2. ANTECEDENTES");
        AddParagraph(section, result.ResumenAnamnesis, "Sin antecedentes registrados");

        AddSectionHeading(section, "3. RESULTADO CUALITATIVO", true);
        AddResultadoCualitativo(section, result);

        AddSectionHeading(section, "4. RESULTADO CUANTITATIVO", true);
        AddResultadoCuantitativo(section, result);

        AddSectionHeading(section, "5. OBSERVACIONES Y SUGERENCIAS", true);
        AddObservaciones(section, result);

        AddFirmas(section, result);

        return document;
    }

    private static void AddHeader(Section section)
    {
        var table = section.Headers.Primary.AddTable();
        table.Borders.Bottom.Width = 1;
        table.Borders.Bottom.Color = Colors.DarkBlue;

        table.AddColumn("4.5cm");
        table.AddColumn("11.5cm");

        var row = table.AddRow();
        row.VerticalAlignment = VerticalAlignment.Center;

        var logoCell = row.Cells[0];
        logoCell.VerticalAlignment = VerticalAlignment.Center;
        var logoParagraph = logoCell.AddParagraph();
        logoParagraph.Format.Alignment = ParagraphAlignment.Left;
        var logo = logoParagraph.AddImage(LoadLogoBase64());
        logo.Height = "2.4cm";
        logo.LockAspectRatio = true;

        var textCell = row.Cells[1];
        textCell.VerticalAlignment = VerticalAlignment.Center;

        var name1 = textCell.AddParagraph("Centro de evaluaciones e intervención en Neurodiversidad.");
        name1.Format.Alignment = ParagraphAlignment.Right;
        name1.Format.Font.Size = 10;
        name1.Format.Font.Bold = true;

        var name2 = textCell.AddParagraph("Terapia Ocupacional   Fonoaudiología   Psicología");
        name2.Format.Alignment = ParagraphAlignment.Right;
        name2.Format.Font.Size = 9;
        name2.Format.Font.Color = Colors.DarkBlue;
        name2.Format.SpaceBefore = "0.1cm";
    }

    private static void AddSectionHeading(Section section, string text, bool pageBreakBefore = false)
    {
        var p = section.AddParagraph(text);
        p.Format.Font.Size = 12;
        p.Format.Font.Bold = true;
        p.Format.Font.Color = Colors.DarkBlue;
        p.Format.SpaceBefore = "0.5cm";
        p.Format.SpaceAfter = "0.25cm";
        if (pageBreakBefore) p.Format.PageBreakBefore = true;
    }

    private static void AddIdentificationTable(Section section, ResultDetailDto result)
    {
        var table = section.AddTable();
        table.Rows.LeftIndent = 0;
        table.AddColumn("4.5cm");
        table.AddColumn("11.5cm");

        AddDataRow(table, "Nombre:", result.PatientName);
        AddDataRow(table, "RUT:", string.IsNullOrEmpty(result.PatientRut) ? "—" : result.PatientRut);
        AddDataRow(table, "Fecha de nacimiento:", FormatDate(result.PatientBirthDate));
        AddDataRow(table, "Edad:", CalculateAge(result.PatientBirthDate));
        AddDataRow(table, "Género:", string.IsNullOrEmpty(result.PatientSexo) ? "—" : result.PatientSexo);
        AddDataRow(table, "Fecha de evaluación:", result.Date.ToString("dd/MM/yyyy"));
        AddDataRow(table, "Examinadora:", string.IsNullOrEmpty(result.EvaluatorName) ? "—" : result.EvaluatorName);
    }

    private static void AddDataRow(Table table, string label, string value)
    {
        var row = table.AddRow();
        row.Height = "0.7cm";

        row.Cells[0].VerticalAlignment = VerticalAlignment.Center;
        var labelParagraph = row.Cells[0].AddParagraph(label);
        labelParagraph.Format.Font.Bold = true;
        labelParagraph.Format.Font.Size = 10;

        row.Cells[1].VerticalAlignment = VerticalAlignment.Center;
        var valueParagraph = row.Cells[1].AddParagraph(value);
        valueParagraph.Format.Font.Size = 10;
    }

    private static void AddResultadoCualitativo(Section section, ResultDetailDto result)
    {
        var reportAnswers = result.Answers.Where(a => !string.IsNullOrEmpty(a.ReportText)).ToList();
        var hasCustomDescription = !string.IsNullOrWhiteSpace(result.DescripcionResultados);
        if (hasCustomDescription || reportAnswers.Count > 0)
        {
            var label = section.AddParagraph("Descripción de resultados");
            label.Format.Font.Bold = true;
            label.Format.Font.Size = 10;
            label.Format.SpaceBefore = "0.2cm";
            label.Format.SpaceAfter = "0.1cm";

            if (hasCustomDescription)
            {
                var p = section.AddParagraph(result.DescripcionResultados!);
                p.Format.Font.Size = 10;
                p.Format.SpaceAfter = "0.15cm";
            }
            else
            {
                foreach (var answer in reportAnswers)
                {
                    var p = section.AddParagraph();
                    p.Format.Font.Size = 10;
                    p.Format.SpaceAfter = "0.15cm";
                    p.AddText(answer.ReportText!);
                }
            }
        }

        if (!string.IsNullOrEmpty(result.Clasificacion))
        {
            var p = section.AddParagraph();
            p.Format.SpaceAfter = "0.2cm";
            p.AddFormattedText("Clasificación: ", TextFormat.Bold);
            p.AddFormattedText(result.Clasificacion, TextFormat.Bold);
        }

        if (!hasCustomDescription && reportAnswers.Count == 0 && string.IsNullOrEmpty(result.Clasificacion))
        {
            AddParagraph(section, null, "Sin resultados cualitativos registrados");
        }
    }

    private static void AddResultadoCuantitativo(Section section, ResultDetailDto result)
    {
        foreach (var mod in result.ModuleScores)
        {
            var moduleHeading = section.AddParagraph(mod.ModuleName);
            moduleHeading.Format.Font.Bold = true;
            moduleHeading.Format.Font.Size = 10;
            moduleHeading.Format.SpaceBefore = "0.3cm";
            moduleHeading.Format.SpaceAfter = "0.15cm";

            var table = section.AddTable();
            table.Borders.Width = 0.4;
            table.Borders.Color = Colors.LightGray;
            table.AddColumn("12.4cm");
            table.AddColumn("1.6cm");

            var headerRow = table.AddRow();
            headerRow.Shading.Color = Colors.LightGray;
            SetCell(headerRow.Cells[0], "Descripción", true, ParagraphAlignment.Left);
            SetCell(headerRow.Cells[1], "Puntaje", true, ParagraphAlignment.Center);

            var moduleAnswers = result.Answers
                .Where(a => a.ModuleId == mod.ModuleId)
                .ToList();

            foreach (var answer in moduleAnswers)
            {
                var row = table.AddRow();
                SetCell(row.Cells[0], answer.QuestionTitle, false, ParagraphAlignment.Left);
                SetCell(row.Cells[1], answer.Value.ToString(), false, ParagraphAlignment.Center);
            }

            var totalRow = table.AddRow();
            totalRow.Shading.Color = Colors.LightGray;
            SetCell(totalRow.Cells[0], $"Total {mod.ModuleName}", true, ParagraphAlignment.Left);
            SetCell(totalRow.Cells[1], mod.Total.ToString(), true, ParagraphAlignment.Center);
        }

        if (result.ModuleScores.Count > 0)
        {
            var global = section.AddParagraph();
            global.Format.SpaceBefore = "0.3cm";
            global.AddFormattedText("Puntuación total global: ", TextFormat.Bold);
            global.AddFormattedText(result.ModuleScores.Sum(m => m.Total).ToString(), TextFormat.Bold);
        }
    }

    private static void SetCell(Cell cell, string text, bool bold, ParagraphAlignment alignment)
    {
        cell.VerticalAlignment = VerticalAlignment.Center;
        var p = cell.AddParagraph(text);
        p.Format.Font.Size = 9;
        p.Format.Font.Bold = bold;
        p.Format.Alignment = alignment;
    }

    private static void AddObservaciones(Section section, ResultDetailDto result)
    {
        var added = false;

        if (!string.IsNullOrEmpty(result.Diagnostico))
        {
            AddLabeledParagraph(section, "Observaciones al diagnóstico:", result.Diagnostico);
            added = true;
        }

        if (!added)
        {
            AddParagraph(section, null, "Sin observaciones registradas");
        }
    }

    private static void AddLabeledParagraph(Section section, string label, string value)
    {
        var p = section.AddParagraph();
        p.Format.SpaceAfter = "0.2cm";
        p.AddFormattedText(label + " ", TextFormat.Bold);
        p.AddText(value);
    }

    private static void AddFirmas(Section section, ResultDetailDto result)
    {
        var firmas = result.Firmas.OrderBy(f => f.Orden).ToList();
        if (firmas.Count == 0)
        {
            AddParagraph(section, null, "Sin firmas registradas");
            return;
        }

        var table = section.AddTable();
        table.Rows.LeftIndent = 0;
        table.AddColumn("8cm");
        table.AddColumn("8cm");

        var rows = (int)Math.Ceiling(firmas.Count / 2.0);
        for (var i = 0; i < rows; i++)
        {
            var row = table.AddRow();
            row.Height = "5cm";

            for (var j = 0; j < 2; j++)
            {
                var index = i * 2 + j;
                if (index >= firmas.Count) continue;
                AddFirmaCell(row.Cells[j], firmas[index]);
            }
        }
    }

    private static void AddFirmaCell(Cell cell, FirmaDto firma)
    {
        cell.VerticalAlignment = VerticalAlignment.Bottom;

        var imagePath = FirmaImageBase64(firma);
        if (imagePath != null)
        {
            var imageParagraph = cell.AddParagraph();
            imageParagraph.Format.Alignment = ParagraphAlignment.Center;
            imageParagraph.Format.SpaceAfter = "0.15cm";
            var image = imageParagraph.AddImage(imagePath);
            image.Height = "2.5cm";
            image.LockAspectRatio = true;
        }

        var name = cell.AddParagraph(firma.Nombre);
        name.Format.Font.Bold = true;
        name.Format.Font.Size = 10;
        name.Format.Alignment = ParagraphAlignment.Center;

        if (!string.IsNullOrEmpty(firma.Cargo))
        {
            var cargo = cell.AddParagraph(firma.Cargo);
            cargo.Format.Font.Size = 9;
            cargo.Format.Alignment = ParagraphAlignment.Center;
        }

        if (!string.IsNullOrEmpty(firma.TextoExtra))
        {
            var extra = cell.AddParagraph(firma.TextoExtra);
            extra.Format.Font.Size = 9;
            extra.Format.Alignment = ParagraphAlignment.Center;
        }
    }

    private static void AddParagraph(Section section, string? text, string placeholder)
    {
        var p = section.AddParagraph(string.IsNullOrWhiteSpace(text) ? placeholder : text);
        p.Format.Font.Size = 10;
        p.Format.SpaceAfter = "0.2cm";
    }

    private static string? FirmaImageBase64(FirmaDto firma)
    {
        var data = firma.ImagenBase64;
        if (string.IsNullOrWhiteSpace(data)) return null;

        var index = data.IndexOf(',');
        var base64 = index >= 0 ? data[(index + 1)..] : data;
        if (string.IsNullOrWhiteSpace(base64)) return null;

        return "base64:" + base64;
    }

    private static string LoadLogoBase64()
    {
        using var stream = typeof(PdfService).Assembly.GetManifestResourceStream("Ado.Api.Images.Logo.jpeg");
        if (stream == null)
            throw new InvalidOperationException("No se encontró el recurso embebido Ado.Api.Images.Logo.jpeg");

        using var ms = new MemoryStream();
        stream.CopyTo(ms);
        return "base64:" + Convert.ToBase64String(ms.ToArray());
    }

    private static string CalculateAge(DateTime? birthDate)
    {
        if (birthDate == null) return "—";

        var birth = birthDate.Value.Date;
        var today = DateTime.Today;
        var age = today.Year - birth.Year;
        if (today.Month < birth.Month || (today.Month == birth.Month && today.Day < birth.Day))
            age--;

        return $"{age} años";
    }

    private static string FormatDate(DateTime? date) =>
        date.HasValue ? date.Value.ToString("dd/MM/yyyy") : "—";
}
