# لوحة تحكم فانوس

لوحة التحكم بتاعة موقع [فانوس](https://github.com/HossamN0/ahmed). بتتكلم مع **نفس قاعدة بيانات Supabase** بتاعة الموقع، فأي تعديل هنا بيظهر في الموقع على طول.

## التشغيل

```bash
npm install
cp .env.example .env.local   # وحط رابط Supabase والـ publishable key (نفس اللي في الموقع)
npm run dev                  # http://localhost:5174
```

## الأمان

- اللوحة بتستخدم الـ **publishable key** بس، زي الموقع بالظبط. مفيش أي مفتاح سري هنا.
- مين أدمن بيتحدد من جدول `admins` في قاعدة البيانات، والدالة `is_admin()` هي اللي بتتأكد.
- كل حاجة الأدمن بيعملها محمية من قاعدة البيانات نفسها (RLS ودوال بتتأكد إنه أدمن)، مش من اللوحة بس. يعني حتى لو حد فتح اللوحة، من غير حساب أدمن مش هيقدر يشوف أو يعدّل حاجة.
- الـ migrations بتاعة الأدمن موجودة في ريبو الموقع (`supabase/migrations`)، لأن قاعدة البيانات واحدة.

## إضافة أدمن

مفيش تسجيل حساب من اللوحة. الأدمن لازم يكون عامل حساب عادي في الموقع الأول، وبعدين من **SQL Editor** في Supabase:

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'admin@example.com';
```

ولشيل أدمن:

```sql
delete from public.admins where user_id = (select id from auth.users where email = 'admin@example.com');
```

## أنواع قاعدة البيانات

`src/lib/database.types.ts` منسوخ من ريبو الموقع. لما الـ schema تتغيّر، انسخه تاني من هناك (أو اعمله من جديد بـ `npx supabase gen types typescript`).

## الأقسام

| القسم | الحالة |
|---|---|
| الرئيسية (الأرقام، التسجيلات، آخر المسجّلين، عدد المحتوى) | ✅ |
| نصوص الصفحات، الأقسام والمواضيع، الدروس، القصص، Fun، الملفات، أولياء الأمور، الخطط، الأوسمة، الشروط | قريبًا |
