/// <reference path="../pb_data/types.d.ts" />
migrate((db) => {
  const dao = new Dao(db)
  const collection = dao.findCollectionByNameOrId("pn9fl08rys5rpsy")

  // add
  collection.schema.addField(new SchemaField({
    "system": false,
    "id": "iqy133ne",
    "name": "cityId",
    "type": "number",
    "required": false,
    "presentable": false,
    "unique": false,
    "options": {
      "min": null,
      "max": null,
      "noDecimal": false
    }
  }))

  return dao.saveCollection(collection)
}, (db) => {
  const dao = new Dao(db)
  const collection = dao.findCollectionByNameOrId("pn9fl08rys5rpsy")

  // remove
  collection.schema.removeField("iqy133ne")

  return dao.saveCollection(collection)
})
