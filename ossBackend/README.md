# OSS Quality Model Backend

Spring Boot + PostgreSQL backend for managing OSS quality models, their
characteristics, and subcharacteristics. This project exposes REST APIs for
authentication and model management.

## What This Backend Can Do

- User authentication (login and register)
- Create, update, delete, and list quality models
- List published models
- Fetch a model with nested characteristics and subcharacteristics
- Create quality characteristics and subcharacteristics

## Database Note (Initial Admin)

I inserted an admin user directly in PostgreSQL and used that user to log in.
If you plan to reproduce this, either:
- Create the admin via `POST /api/auth/register`, or
- Insert directly in the `users` table and then log in with the same email and
  password.

## API Endpoints

Base URL: `http://localhost:8080/api`

### Auth

- `POST /auth/login`
  - Checks email/password against `users`.
  - Returns `userId` and `role` on success.

- `POST /auth/register`
  - Creates a new user.
  - Returns created `userId`.

### Models

- `GET /models`
  - Lists all `published` models (with nested characteristics).

- `GET /models/{modelId}`
  - Returns a single model with nested characteristics and subcharacteristics.

- `GET /my-models/{userId}`
  - Returns all models authored by the given user (with nested data).

- `POST /models`
  - Creates a new model.

- `PUT /models/{modelId}`
  - Updates fields of an existing model.

- `DELETE /models/{modelId}`
  - Deletes a model.

### Full Model (Visual Editor)

GET `/models-full/{modelId}`
  - (WIP) Returns full model graph for Visual Editor (information need, measurable concepts, measures, impacts, aspects, characteristics).

POST `/models-full`
- Creates a model together with:
  - information need
  - measurable concepts
  - measures + measure-measurable links
  - impacts (measurable -> subcharacteristic)
  - optional oss aspect weight updates (demo mode)

### Characteristics

- `POST /quality-characteristics`
  - Creates a quality characteristic under a model.

- `POST /quality-sub-characteristics`
  - Creates a subcharacteristic under a characteristic.

## Run

```
.\mvnw.cmd spring-boot:run
```
Base URL: http://localhost:8080/api
1) POST /auth/login
Açıklama: Email/şifre kontrolü yapar.
Body: { "email": "...", "password": "..." }
200: başarılı giriş, userId ve role döner.
401: hatalı giriş.
2) GET /models
Açıklama: Sadece status = "published" olan modelleri listeler.
3) GET /my-models/{userId}
Açıklama: Belirli kullanıcının oluşturduğu tüm modelleri döner.
4) GET /models/{modelId}
Açıklama: Tek bir modelin detayını döner.
404: model yoksa.
5) POST /models
Açıklama: Yeni model oluşturur.
Body: qualityModelId, modelName, version, authorId zorunlu; description, isPublic, status opsiyonel.
201: oluşturuldu.
6) PUT /models/{modelId}
Açıklama: Model günceller (partial update).
404: model yoksa.
7) DELETE /models/{modelId}
Açıklama: Model siler.
204: başarılı.
