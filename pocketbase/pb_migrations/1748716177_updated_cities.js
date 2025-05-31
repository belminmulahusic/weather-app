/// <reference path="../pb_data/types.d.ts" />
migrate((db) => {
  const dao = new Dao(db)
  const collection = dao.findCollectionByNameOrId("pn9fl08rys5rpsy")

  // add
  collection.schema.addField(new SchemaField({
    "system": false,
    "id": "iv8t2zdt",
    "name": "alias",
    "type": "json",
    "required": false,
    "presentable": false,
    "unique": false,
    "options": {
      "maxSize": 2000000
    }
  }))

  return dao.saveCollection(collection)
}, (db) => {
  const dao = new Dao(db)
  const collection = dao.findCollectionByNameOrId("pn9fl08rys5rpsy")

  // remove
  collection.schema.removeField("iv8t2zdt")

  return dao.saveCollection(collection)
})
