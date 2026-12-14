Add-Type -AssemblyName System.Drawing

$srcPath = "C:\Users\kacpe\.gemini\antigravity\brain\341f5184-f801-42ca-8c4f-30465af60538\.user_uploaded\media_1794590090182_265bb2de.png"
$src = [System.Drawing.Bitmap]::FromFile($srcPath)

$bgColor = $src.GetPixel(600, 100)
Write-Host "Detected background color: R=$($bgColor.R), G=$($bgColor.G), B=$($bgColor.B)"

# Bounding box of the mark in top-right quadrant
$markX = 647
$markY = 104
$markW = 242
$markH = 228

# Helper to crop bitmap
function Crop-Bitmap($source, $x, $y, $w, $h) {
    $rect = New-Object System.Drawing.Rectangle($x, $y, $w, $h)
    $cropped = New-Object System.Drawing.Bitmap($w, $h, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($cropped)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.DrawImage($source, 0, 0, $rect, [System.Drawing.GraphicsUnit]::Pixel)
    $g.Dispose()
    return $cropped
}

# Helper to remove dark background and make it transparent for adaptive icon
function Make-Transparent-Mark($source, $bgR, $bgG, $bgB) {
    $w = $source.Width
    $h = $source.Height
    $result = New-Object System.Drawing.Bitmap($w, $h, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    for ($y = 0; $y -lt $h; $y++) {
        for ($x = 0; $x -lt $w; $x++) {
            $c = $source.GetPixel($x, $y)
            # Distance from background color
            $dist = [Math]::Sqrt([Math]::Pow($c.R - $bgR, 2) + [Math]::Pow($c.G - $bgG, 2) + [Math]::Pow($c.B - $bgB, 2))
            if ($dist -lt 15) {
                # Transparent background
                $result.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(0, 0, 0, 0))
            } elseif ($dist -lt 30) {
                # Smooth antialiasing edge
                $alpha = [int](($dist - 15) / 15 * 255)
                $result.SetPixel($x, $y, [System.Drawing.Color]::FromArgb($alpha, $c.R, $c.G, $c.B))
            } else {
                $result.SetPixel($x, $y, $c)
            }
        }
    }
    return $result
}

$rawMark = Crop-Bitmap $src $markX $markY $markW $markH
$transparentMark = Make-Transparent-Mark $rawMark $bgColor.R $bgColor.G $bgColor.B

# 1. Generate assets/adaptive-icon.png (432x432 px, transparent background, safe zone <= 288x288)
$adaptiveSize = 432
$adaptiveBmp = New-Object System.Drawing.Bitmap($adaptiveSize, $adaptiveSize, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$gAdaptive = [System.Drawing.Graphics]::FromImage($adaptiveBmp)
$gAdaptive.Clear([System.Drawing.Color]::Transparent)
$gAdaptive.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$gAdaptive.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$gAdaptive.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

# Target size inside 288x288 safe circle
$targetW = 252
$targetH = [int]($targetW * ($markH / $markW))
$posX = [int](($adaptiveSize - $targetW) / 2)
$posY = [int](($adaptiveSize - $targetH) / 2)
$destRect = New-Object System.Drawing.Rectangle($posX, $posY, $targetW, $targetH)
$gAdaptive.DrawImage($transparentMark, $destRect)
$gAdaptive.Dispose()
$adaptiveBmp.Save("assets/adaptive-icon.png", [System.Drawing.Imaging.ImageFormat]::Png)
$adaptiveBmp.Dispose()
Write-Host "Generated assets/adaptive-icon.png (432x432)"

# 2. Generate assets/icon.png (1024x1024 px and 512x512)
$iconSize = 1024
$iconBmp = New-Object System.Drawing.Bitmap($iconSize, $iconSize, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$gIcon = [System.Drawing.Graphics]::FromImage($iconBmp)
# Solid Dark Navy background (#0B111E)
$brandNavyColor = [System.Drawing.Color]::FromArgb(255, 11, 17, 30)
$gIcon.Clear($brandNavyColor)
$gIcon.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$gIcon.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$gIcon.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

$iconTargetW = 680
$iconTargetH = [int]($iconTargetW * ($markH / $markW))
$iconPosX = [int](($iconSize - $iconTargetW) / 2)
$iconPosY = [int](($iconSize - $iconTargetH) / 2)
$iconDestRect = New-Object System.Drawing.Rectangle($iconPosX, $iconPosY, $iconTargetW, $iconTargetH)
$gIcon.DrawImage($transparentMark, $iconDestRect)
$gIcon.Dispose()
$iconBmp.Save("assets/icon.png", [System.Drawing.Imaging.ImageFormat]::Png)

# Also generate 512x512 for Google Play Store
$playStoreBmp = New-Object System.Drawing.Bitmap(512, 512, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$gPlay = [System.Drawing.Graphics]::FromImage($playStoreBmp)
$gPlay.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$gPlay.DrawImage($iconBmp, 0, 0, 512, 512)
$gPlay.Dispose()
$playStoreBmp.Save("assets/play-store-512.png", [System.Drawing.Imaging.ImageFormat]::Png)
$playStoreBmp.Dispose()
$iconBmp.Dispose()
Write-Host "Generated assets/icon.png (1024x1024) and assets/play-store-512.png (512x512)"

# 3. Generate assets/splash-icon.png (512x512 transparent for Expo Splash)
$splashSize = 512
$splashBmp = New-Object System.Drawing.Bitmap($splashSize, $splashSize, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$gSplash = [System.Drawing.Graphics]::FromImage($splashBmp)
$gSplash.Clear([System.Drawing.Color]::Transparent)
$gSplash.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$gSplash.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality

$splashTargetW = 280
$splashTargetH = [int]($splashTargetW * ($markH / $markW))
$splashPosX = [int](($splashSize - $splashTargetW) / 2)
$splashPosY = [int](($splashSize - $splashTargetH) / 2)
$splashDestRect = New-Object System.Drawing.Rectangle($splashPosX, $splashPosY, $splashTargetW, $splashTargetH)
$gSplash.DrawImage($transparentMark, $splashDestRect)
$gSplash.Dispose()
$splashBmp.Save("assets/splash-icon.png", [System.Drawing.Imaging.ImageFormat]::Png)
$splashBmp.Dispose()
Write-Host "Generated assets/splash-icon.png (512x512)"

# 4. Generate assets/feature-graphic.png (1024x500 for Google Play Store listing)
$featureW = 1024
$featureH = 500
$featureBmp = New-Object System.Drawing.Bitmap($featureW, $featureH, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$gFeature = [System.Drawing.Graphics]::FromImage($featureBmp)
$gFeature.Clear($brandNavyColor)
$gFeature.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$gFeature.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$gFeature.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

# Draw Mark on the left-center
$featMarkW = 260
$featMarkH = [int]($featMarkW * ($markH / $markW))
$featMarkX = 110
$featMarkY = [int](($featureH - $featMarkH) / 2)
$gFeature.DrawImage($transparentMark, $featMarkX, $featMarkY, $featMarkW, $featMarkH)

# Draw Title and Subtitle on the right
$fontTitle = New-Object System.Drawing.Font("Segoe UI", 52, [System.Drawing.FontStyle]::Bold)
$fontLocker = New-Object System.Drawing.Font("Segoe UI", 52, [System.Drawing.FontStyle]::Bold)
$fontSub = New-Object System.Drawing.Font("Segoe UI", 17, [System.Drawing.FontStyle]::Regular)
$fontBadge = New-Object System.Drawing.Font("Segoe UI", 13, [System.Drawing.FontStyle]::Bold)

$brushWhite = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
$brushTeal = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 45, 212, 191)) # #2DD4BF
$brushGray = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 148, 163, 184)) # #94A3B8
$brushMint = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 16, 185, 129)) # #10B981

$textStartX = 425
$textStartY = 135

$gFeature.DrawString("Docu", $fontTitle, $brushWhite, $textStartX, $textStartY)
$sizeDocu = $gFeature.MeasureString("Docu", $fontTitle)
$gFeature.DrawString("Locker", $fontLocker, $brushTeal, ($textStartX + $sizeDocu.Width - 12), $textStartY)

# Polish characters using Unicode codepoints to guarantee 100% correct encoding on any Windows shell
$char_o_acute = [char]0x00F3 # ó
$char_bullet = [char]0x2022  # •

$subTitle = "Tw" + $char_o_acute + "j prywatny sejf paragon" + $char_o_acute + "w i rejestr gwarancji"
$badgeText = "100% Zero-Data  " + $char_bullet + "  Edge AI OCR  " + $char_bullet + "  Offline-First"

$gFeature.DrawString($subTitle, $fontSub, $brushGray, $textStartX, ($textStartY + 82))
$gFeature.DrawString($badgeText, $fontBadge, $brushMint, $textStartX, ($textStartY + 125))

$brushWhite.Dispose()
$brushTeal.Dispose()
$brushGray.Dispose()
$brushMint.Dispose()
$fontTitle.Dispose()
$fontLocker.Dispose()
$fontSub.Dispose()
$fontBadge.Dispose()
$gFeature.Dispose()

$featureBmp.Save("assets/feature-graphic.png", [System.Drawing.Imaging.ImageFormat]::Png)
$featureBmp.Dispose()
Write-Host "Generated assets/feature-graphic.png (1024x500)"

$rawMark.Dispose()
$transparentMark.Dispose()
$src.Dispose()
Write-Host "Asset generation finished successfully!"
