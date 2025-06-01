/// <reference path="../pb_data/types.d.ts" />
migrate((db) => {
  const dao = new Dao(db)
  const collection = dao.findCollectionByNameOrId("pn9fl08rys5rpsy")

  collection.indexes = [
    "CREATE INDEX `idx_SjKZUg6` ON `cities` (`cityId`)"
  ]

  return dao.saveCollection(collection)
}, (db) => {
  const dao = new Dao(db)
  const collection = dao.findCollectionByNameOrId("pn9fl08rys5rpsy")

  collection.indexes = []

  return dao.saveCollection(collection)
})
