import { list, paragraph, table } from '../helpers'

export default {
  id: 'network-dns',
  title: 'DNS',
  summary: 'A, CNAME, TTL, resolver и диагностика домена.',
  blocks: [
    paragraph(
      'Зачем DevOps-у DNS',
      'DNS связывает доменное имя с инфраструктурой. Ошибка в записи, TTL или resolver может выглядеть как падение приложения, хотя сам сервис работает.'
    ),
    list('Оглавление DNS-записей', [
      {
        title: 'A / AAAA',
        text: 'A-запись указывает домен на IPv4-адрес, AAAA — на IPv6-адрес. Это базовая связь “имя -> адрес”. Если сайт не открывается, DevOps часто сначала проверяет, куда резолвится домен, тот ли IP вернулся и не кешируется ли старое значение из-за TTL.'
      },
      {
        title: 'CNAME',
        text: 'CNAME делает один домен псевдонимом другого домена. Это часто используют для CDN, балансировщиков и managed-сервисов, где конечный IP может меняться. Важно помнить: CNAME указывает на имя, а не на IP, и на корневом домене его часто нельзя использовать из-за DNS-ограничений.'
      },
      {
        title: 'TXT',
        text: 'TXT-запись хранит произвольный текст, но на практике чаще всего нужна для проверок владения доменом и почтовой безопасности: SPF, DKIM, DMARC. Для DevOps это встречается при подключении домена к облакам, CDN, email-сервисам и выпуске сертификатов.'
      }
    ]),
    table('Команды DNS', [
      {
        command: 'dig example.com A',
        meaning: 'Проверяет A-запись домена.',
        example: 'Когда нужно понять, на какой IP указывает домен.',
        result: 'example.com.  300  IN  A  93.184.216.34'
      },
      {
        command: 'dig example.com CNAME',
        meaning: 'Проверяет CNAME-запись.',
        example: 'Когда домен должен вести на CDN или балансировщик.',
        result: 'example.com.  300  IN  CNAME  app-lb.example.net.'
      },
      {
        command: 'nslookup example.com',
        meaning: 'Быстрая проверка DNS-ответа через системный resolver.',
        example: 'Когда нужно сравнить результат с dig.',
        result: 'Name: example.com\nAddress: 93.184.216.34'
      }
    ])
  ]
}
