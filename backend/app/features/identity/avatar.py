"""Authenticated account thumbnails. Never stores the uploaded original or its metadata."""
import base64
import binascii
from io import BytesIO
import warnings
from fastapi import HTTPException
from PIL import Image, ImageOps, UnidentifiedImageError


def thumbnail(value: str | None) -> str | None:
    if value is None:
        return None
    try:
        raw = base64.b64decode(value, validate=True)
    except (ValueError, binascii.Error):
        raise HTTPException(422, 'Não foi possível ler a foto. Escolha uma imagem PNG, JPEG ou WebP.')
    if not raw or len(raw) > 2 * 1024 * 1024:
        raise HTTPException(422, 'Escolha uma foto de até 2 MB.')
    try:
        with warnings.catch_warnings():
            warnings.simplefilter('error', Image.DecompressionBombWarning)
            with Image.open(BytesIO(raw)) as image:
                if image.format not in ('PNG', 'JPEG', 'WEBP'):
                    raise ValueError()
                if image.width * image.height > 16_000_000:
                    raise ValueError()
                image.load()
                oriented = ImageOps.exif_transpose(image).convert('RGBA')
                oriented.thumbnail((256, 256), Image.Resampling.LANCZOS)
                clean = Image.new('RGB', oriented.size, 'white')
                clean.paste(oriented, mask=oriented.getchannel('A'))
                output = BytesIO()
                clean.save(output, format='JPEG', quality=82, optimize=True)
        uri = 'data:image/jpeg;base64,' + base64.b64encode(output.getvalue()).decode('ascii')
        if len(uri) > 100_000:
            raise ValueError()
        return uri
    except (ValueError, OSError, UnidentifiedImageError, Image.DecompressionBombError, Image.DecompressionBombWarning):
        raise HTTPException(422, 'Escolha uma foto PNG, JPEG ou WebP menor. Não foi possível processar esta imagem.')
