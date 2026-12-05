const major = Number(process.versions.node.split(".")[0]);

if (major < 24) {
  console.error(
    "MikeSpace needs Node.js 24 or newer so it can use the built-in SQLite database. This shell is " +
      process.version +
      "."
  );
  console.error("From the project folder: nvm use && npm run dev");
  process.exit(1);
}
