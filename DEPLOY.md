# Guía de Despliegue — Ados

## Requisitos

- VPS Linux (Ubuntu 22.04 recomendado)
- Acceso SSH
- IP pública (ej: `45.236.130.38`)

---

## 1. Conectarse al VPS

```bash
ssh -p 8159 root@45.236.130.38
# Password: B0Nhpzn4m6L2X7F
```

## 2. Instalar dependencias

```bash
apt update && apt upgrade -y
apt install -y postgresql postgresql-contrib nginx
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt install -y nodejs
wget https://dot.net/v1/dotnet-install.sh -O /tmp/dotnet-install.sh
chmod +x /tmp/dotnet-install.sh
/tmp/dotnet-install.sh --channel 9.0
ln -sf /root/.dotnet/dotnet /usr/local/bin/dotnet
```

## 2.1 Instalar ollama (IA local)

La API usa **ollama** en el mismo VPS (`http://localhost:11434`) para generar diagnósticos. Sin ollama, el botón "Generar con IA" devuelve error.

```bash
curl -fsSL https://ollama.com/install.sh | sh
```

Descargar el modelo base (requerido para el diagnóstico):

```bash
ollama pull gemma2:2b
```

Crear el servicio para que arranque con el sistema:

```bash
cat > /etc/systemd/system/ollama.service << 'EOF'
[Unit]
Description=Ollama (IA local)
After=network.target

[Service]
ExecStart=/usr/local/bin/ollama serve
Restart=always
RestartSec=10
Environment=OLLAMA_HOST=0.0.0.0:11434

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable ollama
systemctl start ollama
```

Verificar que responde:

```bash
curl -s http://localhost:11434/api/tags
ollama list
```

> **Nota:** el bloque `AI` de `appsettings.json` (Provider/BaseUrl/Model) apunta por defecto a `ollama` en `localhost:11434` con el modelo `gemma2:2b`. Si quieres que una prueba use otro modelo de ollama, rellena el campo `IAModelName` de esa prueba en la tabla `Tests` (si queda vacío se usa el modelo por defecto).


## 3. Configurar PostgreSQL

```bash
sudo -u postgres psql
```

```sql
CREATE USER ados_user WITH PASSWORD 'AdosDeploy2025!';
CREATE DATABASE adodb OWNER ados_user;
GRANT ALL PRIVILEGES ON DATABASE adodb TO ados_user;
\q
```

Editar `/etc/postgresql/14/main/pg_hba.conf`:
Cambiar `local all all peer` por `local all all md5`

```bash
systemctl restart postgresql
```

## 4. Antes de subir el código

Editar estos archivos:

| Archivo | Cambio |
|---|---|
| `src/services/api.js` | `API_URL = 'http://IP_DEL_VPS:5045/api'` |
| `Ado.Api/Program.cs` | Agregar IP al CORS en `WithOrigins(...)` |
| `Ado.Api/appsettings.json` | Cambiar `Database=adodb` y passwords |
| `Ado.Api/appsettings.json` | Bloque `AI`: verificar `Provider=ollama`, `BaseUrl=http://localhost:11434` y `Model=gemma2:2b` |

## 5. Subir el proyecto

Desde tu PC local:
```bash
# Comprimir (excluyendo node_modules, .git, dist)
tar -czf ados.tar.gz --exclude="node_modules" --exclude=".git" --exclude="dist" .
scp -P 8159 ados.tar.gz root@45.236.130.38:/tmp/
```

En el VPS:
```bash
cp /tmp/ados.tar.gz /root/
cd /root
tar xzf ados.tar.gz
```

## 6. Publicar backend (.NET)

```bash
cd /root/Ado.Api
dotnet publish -c Release -o /root/ados-api
cp /root/Ado.Api/appsettings.json /root/ados-api/
cp -r /root/Ado.Api/SeedData /root/ados-api/
```

## 7. Crear servicio systemd

```bash
cat > /etc/systemd/system/ados-api.service << 'EOF'
[Unit]
Description=Ados API Backend
After=network.target postgresql.service

[Service]
WorkingDirectory=/root/ados-api
ExecStart=/usr/share/dotnet/dotnet /root/ados-api/Ado.Api.dll
Restart=always
RestartSec=10
KillSignal=SIGINT
SyslogIdentifier=ados-api
User=root
Environment=ASPNETCORE_URLS=http://0.0.0.0:5045
Environment=ASPNETCORE_ENVIRONMENT=Production

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable ados-api
systemctl start ados-api
```

## 8. Compilar frontend y configurar Nginx

```bash
cd /root
npm install
npm run build
cp -r dist/* /var/www/html/
chown -R www-data:www-data /var/www/html/
```

Configurar Nginx:
```bash
cat > /etc/nginx/sites-available/ados << 'EOF'
server {
    listen 80 default_server;
    listen [::]:80 default_server;
    server_name _;

    root /var/www/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
EOF

ln -sf /etc/nginx/sites-available/ados /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl reload nginx
```

## 9. Firewall

```bash
ufw allow 8159/tcp
ufw allow 80/tcp
ufw allow 5045/tcp
ufw --force enable
```

## 10. Verificar

```bash
# Frontend
curl -s -o /dev/null -w '%{http_code}' http://localhost:80/

# API login
curl -s -X POST http://localhost:5045/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@ado.com","password":"admin123"}'
```

## Acceso

| Servicio | URL |
|---|---|
| Frontend | http://IP_DEL_VPS |
| API | http://IP_DEL_VPS:5045 |

**Login:** `admin@ado.com` / `admin123`

## Comandos útiles

```bash
journalctl -u ados-api -f   # Ver logs del backend
systemctl restart ados-api   # Reiniciar backend
systemctl reload nginx       # Recargar Nginx
```
