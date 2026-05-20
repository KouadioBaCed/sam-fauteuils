# Firebase migration target

This folder is the future home of the Firebase data layer. The app currently uses
`src/services/products.repository.ts` and `src/services/users.repository.ts`, which expose
small interfaces (`ProductsRepository`, `UsersRepository`).

When migrating:

1. Install Firebase: `npm i firebase`.
2. Add a `config.ts` here exporting the initialized Firebase app and Firestore handle.
3. Implement `productsRepositoryFirebase` and `usersRepositoryFirebase` that match the
   existing interfaces.
4. Swap the export in `services/products.repository.ts` and `services/users.repository.ts`
   from the Supabase implementation to the Firebase one. No other file should need changes.
5. (Optional) Move auth from the env-password admin gate to Firebase Auth, by replacing
   `features/auth/store/authStore.ts`.

Keeping the repository pattern isolates the data layer from the rest of the UI.
