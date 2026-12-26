using System.Text;
using SuracDev.Api.Domains.Documents.Domain;

namespace SuracDev.Api.Tests.Domains.Documents;

public sealed class ImageSizeTests
{
  private static readonly byte[] PngSignature = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A];

  [Fact]
  public void Reads_png()
  {
    byte[] file = [.. PngSignature, 0, 0, 0, 13, .. "IHDR"u8, 0, 0, 0x05, 0xA0, 0, 0, 0x03, 0x84];

    Assert.Equal(new ImageSize(1440, 900), ImageSize.Detect(file));
  }

  [Fact]
  public void Reads_jpeg_behind_its_metadata()
  {
    byte[] metadata = [0xFF, 0xE1, 0x00, 0x04, 0xFF, 0xC0];
    byte[] huffmanTable = [0xFF, 0xC4, 0x00, 0x03, 0x00];
    byte[] frame = [0xFF, 0xFF, 0xC2, 0x00, 0x11, 0x08, 0x03, 0x84, 0x05, 0xA0];

    Assert.Equal(new ImageSize(1440, 900), ImageSize.Detect([0xFF, 0xD8, .. metadata, .. huffmanTable, .. frame]));
  }

  [Fact]
  public void Reads_every_webp_variant()
  {
    byte[] lossy = [.. WebP("VP8 "), 0, 0, 0, 0x9D, 0x01, 0x2A, 0xA0, 0x05, 0x84, 0x03];
    byte[] lossless = [.. WebP("VP8L"), 0x2F, 0x9F, 0xC5, 0xE0, 0x00];
    byte[] extended = [.. WebP("VP8X"), 0, 0, 0, 0, 0x9F, 0x05, 0x00, 0x83, 0x03, 0x00];

    Assert.All([lossy, lossless, extended], file => Assert.Equal(new ImageSize(1440, 900), ImageSize.Detect(file)));
  }

  [Fact]
  public void Knows_no_size_when_the_file_is_cut_off_damaged_or_no_image()
  {
    Assert.Null(ImageSize.Detect([]));
    Assert.Null(ImageSize.Detect(PngSignature));
    Assert.Null(ImageSize.Detect([.. PngSignature, 0, 0, 0, 13, .. "IHDR"u8, 0, 0, 0, 0, 0, 0, 0x03, 0x84]));
    Assert.Null(ImageSize.Detect([0xFF, 0xD8, 0xFF, 0xE1, 0x00, 0x00, 0, 0, 0, 0, 0, 0]));
    Assert.Null(ImageSize.Detect([0xFF, 0xD8, 0xFF, 0xE1, 0xFF, 0xFF, 0, 0, 0, 0, 0, 0]));
    Assert.Null(ImageSize.Detect([0xFF, 0xD8, 0xFF, 0xDA, 0x00, 0x02, 0, 0, 0, 0, 0, 0]));
    Assert.Null(ImageSize.Detect(WebP("VP8X")));
    Assert.Null(ImageSize.Detect("%PDF-1.7 and some more text behind it"u8));
  }

  private static byte[] WebP(string chunk) => Encoding.ASCII.GetBytes($"RIFF\0\0\0\0WEBP{chunk}\0\0\0\0");
}
