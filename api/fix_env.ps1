Stop-Process -Name "node" -Force -ErrorAction SilentlyContinue
Write-Host "Cleaning node_modules..."
Remove-Item -Recurse -Force node_modules -ErrorAction SilentlyContinue
Remove-Item package-lock.json -ErrorAction SilentlyContinue
Write-Host "Installing dependencies..."
npm install
Write-Host "Installing stable Prisma..."
npm install prisma@5.22.0 @prisma/client@5.22.0 --save-exact
Write-Host "Generating Prisma Client..."
npx prisma generate
Write-Host "Done!"
