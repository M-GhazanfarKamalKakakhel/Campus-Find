const { EntitySchema } = require("typeorm");

const User = new EntitySchema({
  name: "User",
  tableName: "users",

  columns: {
    id: {
      type: Number,
      primary: true,
      generated: "increment",
    },

    name: {
      type: "varchar",
      length: 100,
    },

    email: {
      type: "varchar",
      length: 150,
      unique: true,
    },

    password: {
      type: "varchar",
      length: 255,
      select: false,
    },

    created_at: {
      type: "timestamptz",
      createDate: true,
    },
  },
});

module.exports = User;
