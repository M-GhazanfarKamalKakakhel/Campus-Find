const { EntitySchema } = require("typeorm");

const Item = new EntitySchema({
  name: "Item",
  tableName: "items",

  columns: {
    id: {
      type: Number,
      primary: true,
      generated: "increment",
    },

    name: {
      type: "varchar",
      length: 150,
    },

    status: {
      type: "varchar",
      length: 10,
    },

    category: {
      type: "varchar",
      length: 100,
    },

    description: {
      type: "text",
    },

    location: {
      type: "varchar",
      length: 200,
    },

    date_lost_or_found: {
      type: "date",
    },

    image_url: {
      type: "text",
      nullable: true,
    },

    created_at: {
      type: "timestamptz",
      createDate: true,
    },

    user_id: {
      type: Number,
      nullable: true,
    },
  },
});

module.exports = Item;
