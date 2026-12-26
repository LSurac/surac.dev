using Microsoft.EntityFrameworkCore;
using SuracDev.Api.Data;
using SuracDev.Api.Domains.Documents.Domain;

namespace SuracDev.Api.Domains.Documents.Application;

/// <summary>
/// Reads the pixel size of images from their files. It is not a column, because the file already knows it and
/// images uploaded earlier then need no backfill.
/// </summary>
public sealed class ImageSizes(SuracDevDbContext dbContext, DocumentStorage storage)
{
  /// <summary>The sizes by document id; an image whose file is missing or unreadable is left out.</summary>
  public async Task<IReadOnlyDictionary<long, ImageSize>> ReadAsync(
    IReadOnlyCollection<long> documentIds,
    CancellationToken cancellationToken)
  {
    var sizes = new Dictionary<long, ImageSize>();
    if (documentIds.Count == 0)
    {
      return sizes;
    }

    var documents = await dbContext.Documents.AsNoTracking()
      .Where(document => documentIds.Contains(document.Id))
      .Select(document => new { document.Id, document.StoragePath })
      .ToListAsync(cancellationToken);
    foreach (var document in documents)
    {
      if (await ReadAsync(document.StoragePath, cancellationToken) is { } size)
      {
        sizes[document.Id] = size;
      }
    }

    return sizes;
  }

  private async Task<ImageSize?> ReadAsync(string storagePath, CancellationToken cancellationToken)
  {
    try
    {
      await using var file = storage.OpenRead(storagePath);
      var header = new byte[Math.Min(ImageSize.HeaderLength, file.Length)];
      var read = await file.ReadAtLeastAsync(header, header.Length, throwOnEndOfStream: false, cancellationToken);
      return ImageSize.Detect(header.AsSpan(0, read));
    }
    catch (IOException)
    {
      // The size only spares the reader a jump in the layout; the case study is shown without it.
      return null;
    }
  }
}
