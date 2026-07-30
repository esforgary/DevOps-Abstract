import { practiceGuide } from '../helpers'

export default {
  id: 'nginx-practice',
  title: 'Практика',
  summary: 'Reverse proxy, HTTPS, SPA, upload limits и разбор 502/504 через Nginx.',
  blocks: [
    practiceGuide('Практика Nginx', [
      {
        title: 'Поднять reverse proxy к приложению',
        goal: 'Nginx принимает запрос и проксирует его в backend.',
        steps: [
          {
            title: 'Backend',
            text: 'Запуск приложения на локальном порту, например 127.0.0.1:3000. Снаружи этот порт не обязан быть открыт.',
            commands: ['ss -tulpn | grep 3000']
          },
          {
            title: 'Конфиг',
            text: 'Создание server block с server_name, upstream и proxy_pass. Передача Host, X-Forwarded-* и X-Request-ID headers.'
          },
          {
            title: 'Проверка',
            text: 'Выполнение nginx -t, reload и curl с Host header. Если ответ 502, проверка upstream host/port и error.log.',
            commands: ['sudo nginx -t', 'sudo systemctl reload nginx', 'curl -I -H "Host: api.example.com" http://127.0.0.1']
          },
          {
            title: 'Логи',
            text: 'Добавление request_id и upstream timings в log_format, чтобы быстро связывать запросы с backend latency.',
            result: 'Nginx отдает 200/204 и access.log показывает upstream response.'
          }
        ],
        check: 'Итог: внешний запрос проходит через Nginx в backend, headers и logs помогают диагностировать путь.'
      },
      {
        title: 'Настроить HTTPS',
        goal: 'TLS завершается на Nginx, HTTP перенаправляется на HTTPS.',
        steps: [
          {
            title: 'Сертификат',
            text: 'Получение certificate и key через ACME/Let’s Encrypt, internal CA или корпоративный процесс. Файлы key должны быть доступны только root/nginx.'
          },
          {
            title: 'HTTPS server',
            text: 'Добавление listen 443 ssl, ssl_certificate, ssl_certificate_key и server_name. Включение корректной цепочки сертификатов.'
          },
          {
            title: 'HTTP redirect',
            text: 'Отдельный server на 80 возвращает 301 на https://$host$request_uri.'
          },
          {
            title: 'Проверка',
            text: 'Проверка nginx -t, reload, openssl s_client и curl -I -L.',
            commands: ['sudo nginx -t', 'openssl s_client -connect api.example.com:443 -servername api.example.com', 'curl -I -L http://api.example.com']
          }
        ],
        check: 'Итог: сертификат валиден, HTTP уходит на HTTPS, backend получает X-Forwarded-Proto.'
      },
      {
        title: 'Отдать SPA и статику',
        goal: 'Nginx отдает frontend build и не ломает client-side routes.',
        steps: [
          {
            title: 'Build directory',
            text: 'Размещение собранного frontend в /var/www/app или другом отдельном каталоге. Права должны позволять Nginx читать файлы.'
          },
          {
            title: 'Root и index',
            text: 'Настройка root, index и location / с try_files $uri $uri/ /index.html.'
          },
          {
            title: 'Cache headers',
            text: 'Для assets включение долгого cache, а для index.html осторожные headers, чтобы браузер не держал старую entrypoint-страницу слишком долго.'
          },
          {
            title: 'Проверка',
            text: 'Проверка прямого route SPA, например /dashboard, и cache headers для /assets/*.',
            commands: ['curl -I https://app.example.com/dashboard', 'curl -I https://app.example.com/assets/app.js']
          }
        ],
        check: 'Итог: прямой заход на route SPA не дает 404, а assets кешируются ожидаемо.'
      },
      {
        title: 'Настроить upload limits и timeouts',
        goal: 'Большие запросы и долгие операции ведут себя предсказуемо.',
        steps: [
          {
            title: 'Body limit',
            text: 'Настройка client_max_body_size под реальный лимит приложения, например 25m для upload файлов.'
          },
          {
            title: 'Proxy timeouts',
            text: 'Настройка proxy_connect_timeout, proxy_send_timeout и proxy_read_timeout. Увеличение timeout допустимо только после понимания, почему операция долгая.'
          },
          {
            title: 'Согласование лимитов',
            text: 'Проверка, что CDN/WAF/Ingress/Nginx/app используют согласованные лимиты body size и timeouts.'
          },
          {
            title: 'Проверка',
            text: 'Тест upload и долгого запроса с контролем status code, access log и application log.'
          }
        ],
        check: 'Итог: 413/504 появляются только там, где это действительно ожидаемая защита, а не случайная поломка.'
      },
      {
        title: 'Разобрать 502/504 через Nginx',
        goal: 'Отделить проблему proxy от проблемы backend-а.',
        steps: [
          {
            title: 'Access log',
            text: 'Поиск запроса по времени, path или request id. Проверка status, upstream_status, request_time, upstream_response_time.'
          },
          {
            title: 'Error log',
            text: 'Для 502 поиск connection refused, no live upstreams, upstream prematurely closed connection, invalid header. Для 504 - upstream timed out.',
            commands: ['tail -n 100 /var/log/nginx/error.log']
          },
          {
            title: 'Backend',
            text: 'Проверка, слушает ли backend порт и доступен ли он с хоста Nginx.',
            commands: ['ss -tulpn', 'curl -v http://127.0.0.1:3000/health']
          },
          {
            title: 'Исправление',
            text: 'Исправление upstream host/port, readiness, timeout или backend. Timeout увеличивается только если понятно, что операция легитимно долгая.',
            result: 'Статус возвращается к 200/204, upstream errors исчезают.'
          }
        ],
        check: 'Итог: причина 502/504 подтверждена логом и проверкой backend-а.'
      }
    ])
  ]
}
