using System.Buffers.Binary;

namespace SuracDev.Api.Domains.Documents.Domain;

/// <summary>
/// The pixel size of a PNG, JPEG or WebP file, read from its header, so a page can reserve the space of an
/// image before it has loaded. The rotation flag of a camera photo is not taken into account.
/// </summary>
public readonly record struct ImageSize(int Width, int Height)
{
  /// <summary>How many leading bytes <see cref="Detect"/> should get: a JPEG names its size only behind its
  /// metadata, which may hold a preview image and a colour profile.</summary>
  public const int HeaderLength = 256 * 1024;

  private const int JpegSegmentStart = 2;
  private const byte JpegMarkerPrefix = 0xFF;
  private const byte JpegStartOfScan = 0xDA;

  /// <summary>The size, or <c>null</c> when the bytes are no allowed image or do not reach its size.</summary>
  public static ImageSize? Detect(ReadOnlySpan<byte> header)
  {
    var size = FileSignature.Detect(header) switch
    {
      DocumentContentTypes.Png => Png(header),
      DocumentContentTypes.Jpeg => Jpeg(header),
      DocumentContentTypes.WebP => WebP(header),
      _ => null,
    };
    return size is { Width: > 0, Height: > 0 } ? size : null;
  }

  private static ImageSize? Png(ReadOnlySpan<byte> header)
    => header.Length < 24
      ? null
      : new ImageSize(BinaryPrimitives.ReadInt32BigEndian(header[16..]), BinaryPrimitives.ReadInt32BigEndian(header[20..]));

  /// <summary>Walks from segment to segment until the one that starts the frame.</summary>
  private static ImageSize? Jpeg(ReadOnlySpan<byte> header)
  {
    var position = JpegSegmentStart;
    while (position + 9 <= header.Length && header[position] == JpegMarkerPrefix)
    {
      var marker = header[position + 1];
      if (marker == JpegMarkerPrefix)
      {
        position++;
        continue;
      }

      if (IsJpegFrame(marker))
      {
        return new ImageSize(
          BinaryPrimitives.ReadUInt16BigEndian(header[(position + 7)..]),
          BinaryPrimitives.ReadUInt16BigEndian(header[(position + 5)..]));
      }

      if (marker == JpegStartOfScan)
      {
        return null;
      }

      position += 2 + BinaryPrimitives.ReadUInt16BigEndian(header[(position + 2)..]);
    }

    return null;
  }

  /// <summary>C0 to CF start a frame, except the tables DHT (C4) and DAC (CC) and the reserved JPG (C8).</summary>
  private static bool IsJpegFrame(byte marker) => marker is >= 0xC0 and <= 0xCF and not (0xC4 or 0xC8 or 0xCC);

  private static ImageSize? WebP(ReadOnlySpan<byte> header)
  {
    if (header.Length >= 30 && header[12..16].SequenceEqual("VP8 "u8))
    {
      return new ImageSize(
        BinaryPrimitives.ReadUInt16LittleEndian(header[26..]) & 0x3FFF,
        BinaryPrimitives.ReadUInt16LittleEndian(header[28..]) & 0x3FFF);
    }

    if (header.Length >= 25 && header[12..16].SequenceEqual("VP8L"u8))
    {
      var bits = BinaryPrimitives.ReadUInt32LittleEndian(header[21..]);
      return new ImageSize((int)(bits & 0x3FFF) + 1, (int)((bits >> 14) & 0x3FFF) + 1);
    }

    if (header.Length >= 30 && header[12..16].SequenceEqual("VP8X"u8))
    {
      return new ImageSize(UInt24(header[24..]) + 1, UInt24(header[27..]) + 1);
    }

    return null;
  }

  private static int UInt24(ReadOnlySpan<byte> bytes) => bytes[0] | (bytes[1] << 8) | (bytes[2] << 16);
}
