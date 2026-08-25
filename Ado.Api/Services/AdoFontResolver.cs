using System.Reflection;
using PdfSharp.Fonts;

namespace Ado.Api.Services;

public class AdoFontResolver : IFontResolver
{
    public FontResolverInfo? ResolveTypeface(string familyName, bool bold, bool italic)
    {
        var style = (bold, italic) switch
        {
            (true, true) => "BoldItalic",
            (true, false) => "Bold",
            (false, true) => "Italic",
            _ => "Regular"
        };

        return new FontResolverInfo($"Ado.Api.Fonts.LiberationSans-{style}.ttf");
    }

    public byte[]? GetFont(string faceName)
    {
        using var stream = typeof(AdoFontResolver).GetTypeInfo().Assembly
            .GetManifestResourceStream(faceName);
        if (stream == null) return null;

        using var ms = new MemoryStream();
        stream.CopyTo(ms);
        return ms.ToArray();
    }
}
