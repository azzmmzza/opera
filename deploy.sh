#!/bin/zsh
# Publish the working copy (index.html + assets/) to public/, which pm2 `tangofor-life` serves on :3850 → tangofor.life
set -e
cd "${0:A:h}"
mkdir -p public.next
rsync -aL --delete --exclude 'art/SPEC.md' index.html assets public.next/
# cache-bust: stamp css/js/svg-art URLs with a content hash (Cloudflare caches these for hours)
for f in assets/css/style.css assets/js/main.js assets/js/scroll.js assets/js/story.js assets/vendor/gsap.min.js assets/vendor/ScrollTrigger.min.js; do
  h=$(md5sum "$f" | cut -c1-8)
  sed -i "s#\"$f\"#\"$f?v=$h\"#g" public.next/index.html
done
a=$(cat assets/art/*.svg | md5sum | cut -c1-8)
sed -i "s#assets/art/\([^\"?]*\)\.svg#assets/art/\1.svg?v=$a#g" public.next/index.html public.next/assets/js/main.js
rm -rf public.prev; [ -e public ] && mv public public.prev
mv public.next public
echo "deployed $(date '+%F %T') — $(du -sh public | cut -f1)"
