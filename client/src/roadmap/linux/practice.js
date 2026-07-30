import { callout, code, paragraph, practiceGuide } from '../helpers'

export default {
  id: 'linux-practice',
  title: 'Практика',
  summary: 'Инструкции: сервер, SSH, firewall, systemd и деплой без Docker.',
  blocks: [
    paragraph(
      'Как проходить практику',
      'Каждый пункт ниже - не задание, а инструкция процесса. Делать на отдельной виртуалке или учебном сервере и после каждого шага проверять результат командой. Если команда непонятна, разобрать, какой файл, сервис или сетевой порт она меняет.',
      'Практика'
    ),
    practiceGuide('Linux-процессы от А до Я', [
      {
        title: 'Первичная настройка сервера',
        goal: 'Как безопасно подготовить чистый Linux-сервер: пользователь, sudo, SSH по ключам, отключение root/password login и firewall.',
        steps: [
          {
            title: 'Подключиться временным доступом',
            text: 'Сначала зайти тем способом, который дал провайдер: часто это root по паролю или временный пользователь. Эту сессию держать открытой, пока новый доступ не проверен.',
            commands: ['ssh root@SERVER_IP'],
            result: 'Открыта shell-сессия удаленного сервера.',
            verify: 'whoami должен показать root или пользователя провайдера.'
          },
          {
            title: 'Обновить пакеты',
            text: 'На свежем сервере сразу обновить индекс пакетов и установленные пакеты. Это уменьшает риск известных уязвимостей и странных ошибок старых версий.',
            commands: ['apt update', 'apt upgrade -y'],
            result: 'Система установит доступные обновления.',
            verify: 'Команды завершаются без ошибок, apt не держит незавершенные транзакции.',
            warning: 'На production обновления сначала проверяют на staging, но для учебной VM это нормальный первый шаг.'
          },
          {
            title: 'Создать рабочего пользователя',
            text: 'Не работать постоянно под root. Создать обычного пользователя, например deploy, и добавить его в sudo-группу, чтобы административные команды выполнялись явно через sudo.',
            commands: ['adduser deploy', 'usermod -aG sudo deploy', 'id deploy'],
            result: 'Пользователь deploy создан и состоит в группе sudo.',
            verify: 'В выводе id deploy должна быть группа sudo.'
          },
          {
            title: 'Добавить SSH-ключ пользователю',
            text: 'Создать .ssh, вставить публичный ключ в authorized_keys и выставить строгие права. SSH отказывается работать, если права на ключи слишком открытые.',
            commands: [
              'mkdir -p /home/deploy/.ssh',
              'nano /home/deploy/.ssh/authorized_keys',
              'chmod 700 /home/deploy/.ssh',
              'chmod 600 /home/deploy/.ssh/authorized_keys',
              'chown -R deploy:deploy /home/deploy/.ssh'
            ],
            result: 'У deploy есть authorized_keys с публичным ключом администратора.',
            verify: 'ls -ld /home/deploy/.ssh и ls -l authorized_keys показывают владельца deploy и права 700/600.'
          },
          {
            title: 'Проверить новый вход до отключения паролей',
            text: 'Открыть вторую вкладку терминала и попробовать зайти как deploy. Старую root-сессию держать открытой как страховку.',
            commands: ['ssh deploy@SERVER_IP', 'sudo whoami'],
            result: 'Вход по ключу работает, sudo whoami выводит root.',
            verify: 'Если SSH не пускает, смотреть /var/log/auth.log или journalctl -u ssh.'
          },
          {
            title: 'Отключить root-login и вход по паролю',
            text: 'В sshd_config запретить прямой root-вход и password authentication. Так сервер принимает только пользователей с ключом.',
            commands: [
              'sudo nano /etc/ssh/sshd_config',
              'sudo sshd -t',
              'sudo systemctl reload ssh'
            ],
            result: 'SSH перечитал конфиг без перезапуска текущей сессии.',
            verify: 'В конфиге должны быть PermitRootLogin no, PasswordAuthentication no, PubkeyAuthentication yes.',
            warning: 'Всегда выполнять sshd -t до reload. Ошибка в конфиге может закрыть доступ к серверу.'
          },
          {
            title: 'Включить базовый firewall',
            text: 'Сначала разрешить SSH, потом HTTP/HTTPS или нужные порты приложения, и только после этого включать ufw.',
            commands: [
              'sudo ufw allow OpenSSH',
              'sudo ufw allow 80/tcp',
              'sudo ufw allow 443/tcp',
              'sudo ufw enable',
              'sudo ufw status verbose'
            ],
            result: 'Firewall active, нужные порты разрешены.',
            verify: 'Новая SSH-сессия все еще открывается, сайтовые порты не заблокированы.',
            warning: 'Если включить firewall до allow OpenSSH, можно закрыть себе SSH-доступ.'
          }
        ],
        check: 'Процесс завершен, если deploy заходит по ключу, sudo работает, root/password login отключены, ufw активен, а новая SSH-сессия открывается без старой root-сессии.'
      },
      {
        title: 'Написать свой systemd-юнит',
        goal: 'Как превратить простой Python HTTP-сервер в Linux-сервис с автозапуском, рестартом при падении и лимитом памяти.',
        steps: [
          {
            title: 'Создать системного пользователя',
            text: 'Сервису нужен отдельный пользователь без обычного shell-доступа. Так процесс получает минимум прав.',
            commands: [
              'sudo useradd --system --home /opt/demo-http --shell /usr/sbin/nologin app',
              'id app'
            ],
            result: 'Пользователь app создан как system user.',
            verify: 'id app показывает пользователя, а shell у него /usr/sbin/nologin.'
          },
          {
            title: 'Подготовить директорию приложения',
            text: 'Код сервиса положить в /opt/demo-http и передать директорию пользователю app.',
            commands: [
              'sudo mkdir -p /opt/demo-http',
              'sudo nano /opt/demo-http/server.py',
              'sudo chown -R app:app /opt/demo-http',
              'ls -l /opt/demo-http'
            ],
            result: 'server.py лежит в /opt/demo-http и принадлежит app.',
            verify: 'python3 /opt/demo-http/server.py должен запускаться вручную, если выполнить его для быстрой проверки.'
          },
          {
            title: 'Создать unit-файл',
            text: 'Unit-файл описывает, что запускать, от какого пользователя, где рабочая директория и как systemd должен реагировать на падение.',
            commands: ['sudo nano /etc/systemd/system/demo-http.service'],
            result: 'Файл demo-http.service появился в /etc/systemd/system.',
            verify: 'Внутри есть секции Unit, Service и Install.'
          },
          {
            title: 'Добавить рестарт и лимит памяти',
            text: 'Restart=always заставляет systemd поднять сервис после падения. MemoryMax=128M ограничивает память через cgroups.',
            commands: ['grep -E "Restart|MemoryMax" /etc/systemd/system/demo-http.service'],
            result: 'В unit видны Restart=always и MemoryMax=128M.',
            verify: 'systemd сможет применить лимит после daemon-reload и запуска сервиса.'
          },
          {
            title: 'Перечитать systemd и запустить сервис',
            text: 'После создания или изменения unit-файла systemd нужно перечитать конфигурацию, затем включить автозапуск и запустить сервис.',
            commands: [
              'sudo systemctl daemon-reload',
              'sudo systemctl enable --now demo-http',
              'systemctl status demo-http'
            ],
            result: 'Сервис находится в active (running).',
            verify: 'В status виден Main PID и путь к ExecStart.'
          },
          {
            title: 'Проверить порт и HTTP-ответ',
            text: 'Сервис должен слушать 127.0.0.1:8080 и отдавать ответ на curl.',
            commands: ['ss -tulpn | grep 8080', 'curl http://127.0.0.1:8080'],
            result: 'curl возвращает demo-http is alive.',
            verify: 'Если порта нет, смотреть journalctl -u demo-http -n 50 --no-pager.'
          },
          {
            title: 'Проверить автоподнятие после падения',
            text: 'Имитировать аварийное завершение через kill -9 и посмотреть, поднимет ли systemd новый процесс.',
            commands: [
              'MAINPID=$(systemctl show -p MainPID --value demo-http)',
              'sudo kill -9 $MAINPID',
              'sleep 3',
              'systemctl status demo-http',
              'journalctl -u demo-http -n 50 --no-pager'
            ],
            result: 'Сервис снова active, Main PID изменился.',
            verify: 'В journalctl видно, что процесс умер и был перезапущен.'
          }
        ],
        check: 'Процесс завершен, если сервис стартует после reboot, отвечает на curl, после kill -9 поднимается снова, а диагностика понятна через status и journalctl.'
      },
      {
        title: 'Развернуть приложение без Docker',
        goal: 'Как руками поднять приложение на Linux: пользователь, runtime, база, env, systemd, Nginx, firewall и логи.',
        steps: [
          {
            title: 'Подготовить пользователя и директории',
            text: 'Создать отдельного пользователя приложения и директории для кода, логов и frontend-статики.',
            commands: [
              'sudo useradd --system --home /opt/devops-app --shell /usr/sbin/nologin app',
              'sudo mkdir -p /opt/devops-app /var/log/devops-app /var/www/devops-app',
              'sudo chown -R app:app /opt/devops-app /var/log/devops-app'
            ],
            result: 'У приложения есть отдельный пользователь и рабочие директории.',
            verify: 'ls -ld показывает владельца app для /opt/devops-app и /var/log/devops-app.'
          },
          {
            title: 'Установить системные зависимости',
            text: 'Поставить веб-сервер, базу данных и runtime backend-а. Для Node.js проект использовать Node/npm, для Python - python3/venv/pip.',
            commands: ['sudo apt update', 'sudo apt install -y nginx postgresql nodejs npm'],
            result: 'Nginx, PostgreSQL и runtime установлены.',
            verify: 'nginx -v, psql --version и node -v должны вывести версии.'
          },
          {
            title: 'Доставь код на сервер',
            text: 'Код можно получить через git clone или rsync. После копирования проверить, что в /opt/devops-app лежат backend и frontend.',
            commands: [
              'git clone REPO_URL /tmp/devops-app',
              'sudo rsync -a /tmp/devops-app/ /opt/devops-app/',
              'sudo chown -R app:app /opt/devops-app',
              'ls -la /opt/devops-app'
            ],
            result: 'Код приложения находится в /opt/devops-app.',
            verify: 'В директории видны package.json, backend/frontend или структура твоего проекта.'
          },
          {
            title: 'Подготовить базу данных',
            text: 'Приложение не должно ходить в БД под postgres. Создать отдельного пользователя и отдельную базу.',
            commands: [
              'sudo -u postgres createuser devops_app',
              'sudo -u postgres createdb devops_app_db -O devops_app',
              'sudo -u postgres psql -c "\\l"'
            ],
            result: 'Появилась база devops_app_db с владельцем devops_app.',
            verify: 'psql должен показать новую базу в списке.'
          },
          {
            title: 'Создать env-файл backend-а',
            text: 'Переменные окружения хранят адрес БД, порт и режим приложения. Не коммитить реальные секреты в Git.',
            commands: [
              'sudo nano /opt/devops-app/backend/.env',
              'sudo chown app:app /opt/devops-app/backend/.env',
              'sudo chmod 600 /opt/devops-app/backend/.env'
            ],
            result: '.env доступен только пользователю app.',
            verify: 'ls -l .env показывает права 600.'
          },
          {
            title: 'Установить зависимости и проверить backend вручную',
            text: 'Перед systemd проверить, что приложение вообще стартует руками. Так проще отделить ошибку приложения от ошибки unit-файла.',
            commands: [
              'cd /opt/devops-app/backend',
              'npm ci',
              'npm run start'
            ],
            result: 'Backend запускается на 127.0.0.1:3000 или выбранном порту.',
            verify: 'В другой сессии curl http://127.0.0.1:3000/health должен вернуть успешный ответ.'
          },
          {
            title: 'Оформить backend как systemd-сервис',
            text: 'Создать unit с WorkingDirectory, EnvironmentFile, ExecStart, User=app и Restart=always.',
            commands: [
              'sudo nano /etc/systemd/system/devops-app.service',
              'sudo systemctl daemon-reload',
              'sudo systemctl enable --now devops-app',
              'systemctl status devops-app'
            ],
            result: 'Backend управляется через systemd и запускается автоматически.',
            verify: 'journalctl -u devops-app -n 50 --no-pager показывает нормальный старт.'
          },
          {
            title: 'Собрать frontend и настроить Nginx',
            text: 'Frontend собрать в статические файлы, положить в /var/www/devops-app. Nginx отдаёт статику, а /api проксирует на backend.',
            commands: [
              'cd /opt/devops-app/frontend',
              'npm ci',
              'npm run build',
              'sudo rsync -a dist/ /var/www/devops-app/',
              'sudo nano /etc/nginx/sites-available/devops-app',
              'sudo ln -s /etc/nginx/sites-available/devops-app /etc/nginx/sites-enabled/devops-app',
              'sudo nginx -t',
              'sudo systemctl reload nginx'
            ],
            result: 'Nginx принял конфиг и отдаёт frontend.',
            verify: 'curl -I http://127.0.0.1 должен вернуть HTTP 200 или 304.'
          },
          {
            title: 'Открыть порты и проверить снаружи',
            text: 'Разрешить HTTP/HTTPS в firewall и проверить приложение через браузер или curl по публичному IP/домену.',
            commands: [
              'sudo ufw allow 80/tcp',
              'sudo ufw allow 443/tcp',
              'sudo ufw status',
              'curl -I http://SERVER_IP',
              'curl http://SERVER_IP/api/health'
            ],
            result: 'Frontend открывается, API отвечает через Nginx.',
            verify: 'Если снаружи не работает, проверять DNS, firewall провайдера, ufw, nginx -t, ss -tulpn и логи.'
          }
        ],
        check: 'Процесс завершен, если сайт открывается через Nginx, API отвечает, backend управляется systemd, данные пишутся в БД, а ошибки находятся через journalctl и nginx-логи.'
      },
      {
        title: 'Что дальше',
        goal: 'Как превращать практику Linux в повторяемые инструкции и готовые ответы для вопросов.',
        steps: [
          {
            title: 'Сформулировать один процесс',
            text: 'Не брать “выучить Linux”. Брать конкретный процесс: настроить SSH, поднять сервис, найти заполненный диск, починить systemd unit, открыть порт.',
            commands: ['nano linux/practice.md'],
            result: 'В заметке есть название процесса и ожидаемый результат.',
            verify: 'Ожидаемый результат должен описываться одной фразой.'
          },
          {
            title: 'Записать команды и проверки',
            text: 'Для каждого действия записывать не только команду, но и проверку. Команда без проверки не доказывает, что процесс выполнен.',
            commands: [
              'systemctl status SERVICE',
              'journalctl -u SERVICE -n 100 --no-pager',
              'ss -tulpn',
              'curl -I http://127.0.0.1',
              'df -h',
              'free -h'
            ],
            result: 'У каждого шага есть способ доказать успех.',
            verify: 'Если проверку нельзя придумать, шаг описан слишком туманно.'
          },
          {
            title: 'Разбирать ошибки в формате RCA',
            text: 'Для каждой ошибки записывать симптом, гипотезы, команды проверки, настоящую причину и исправление. Это превращается в сильный материал для вопросов.',
            commands: ['nano linux/troubleshooting.md'],
            result: 'Появляется база реальных проблем, а не только идеальных инструкций.',
            verify: 'По записи видно, почему выбранное исправление сработало.'
          },
          {
            title: 'Сохранять инструкцию в Git',
            text: 'После практики зафиксировать финальную версию инструкции. Коммит должен говорить, какой процесс был отработан.',
            commands: [
              'git add linux/practice.md linux/troubleshooting.md',
              'git commit -m "document linux server setup practice"',
              'git push'
            ],
            result: 'Инструкция сохранена в истории и доступна в remote.',
            verify: 'git status чистый, GitHub/GitLab содержит новые заметки.'
          }
        ],
        check: 'Процесс завершен, если по записи можно повторить сценарий с нуля, проверить каждый шаг и объяснить его на вопросах.'
      }
    ]),
    code(
      'Пример server.py для systemd-практики',
      `from http.server import BaseHTTPRequestHandler, HTTPServer


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b"demo-http is alive")


HTTPServer(("127.0.0.1", 8080), Handler).serve_forever()`
    ),
    code(
      'Пример demo-http.service',
      `[Unit]
Description=Demo Python HTTP service
After=network.target

[Service]
User=app
Group=app
WorkingDirectory=/opt/demo-http
ExecStart=/usr/bin/python3 /opt/demo-http/server.py
Restart=always
RestartSec=3
MemoryMax=128M

[Install]
WantedBy=multi-user.target`
    ),
    code(
      'Пример Nginx-конфига для bare metal deploy',
      `server {
    listen 80;
    server_name example.com;

    root /var/www/devops-app;
    index index.html;

    location / {
        try_files $uri /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:3000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}`
    ),
    callout(
      'Главное правило практики',
      'Если команда непонятна, не оставлять ее как магическую строку. Разобрать: какой файл она меняет, какой сервис трогает, какой вывод считается успешным и какой командой это проверить.',
      'success'
    )
  ]
}
