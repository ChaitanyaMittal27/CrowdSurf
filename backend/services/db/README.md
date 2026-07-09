Let's make a separate db handler for each entity that needs CRUD?

Then export these in the main db.ts file in services so that db entities can be accessed in routes like this for ex: db.users.findAll();