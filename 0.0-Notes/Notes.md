# Notes for Royal Jewelers

## How to write commits
1. `feat`:
   When you add any feature to your project.
   For example: `feat(auth): added customer login and registration`
2. `fix`:
   When you add some fixes to your project.
   For example: `fix(cart): prevented adding more than available stock`
3. `test`:
   When you add test cases to your project.
   For example: `test(orders): tested transactional order placement`

PowerShell execution policy (if needed):
```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
Set-ExecutionPolicy -Scope Process Bypass
```

# JWT Secret Generator
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

# Frontend Setup (React + Vite + Tailwind)
```bash
npm create vite@latest frontend -- --template react
cd frontend
npm install
npm install tailwindcss @tailwindcss/vite
npm install react-router-dom
```
