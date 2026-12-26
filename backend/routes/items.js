const express = require("express");
const router = express.Router();

const AppDataSource = require("../config/db");
const Item = require("../models/Item");
const authenticateToken = require("../middleware/auth");

/**
 * @swagger
 * tags:
 *   - name: Items
 *     description: Lost and found item management
 */

/**
 * @swagger
 * /api/items:
 *   get:
 *     summary: Retrieve all items
 *     tags: [Items]
 *     responses:
 *       200:
 *         description: List of all items
 *       500:
 *         description: Failed to retrieve items
 */

// GET: Retrieve all items (Public)
router.get("/", async (req, res) => {
  try {
    const itemRepository = AppDataSource.getRepository(Item);

    const items = await itemRepository.find({
      order: {
        created_at: "DESC",
      },
    });

    res.status(200).json(items);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to retrieve items",
    });
  }
});

/**
 * @swagger
 * /api/items:
 *   post:
 *     summary: Save a new item (Login required)
 *     tags: [Items]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - status
 *               - category
 *               - description
 *               - location
 *               - date_lost_or_found
 *             properties:
 *               name:
 *                 type: string
 *                 example: Black Wallet
 *               status:
 *                 type: string
 *                 enum: [Lost, Found]
 *                 example: Lost
 *               category:
 *                 type: string
 *                 example: Accessories
 *               description:
 *                 type: string
 *                 example: A black leather wallet
 *               location:
 *                 type: string
 *                 example: University Library
 *               date_lost_or_found:
 *                 type: string
 *                 format: date
 *                 example: "2026-12-22"
 *               image_url:
 *                 type: string
 *                 nullable: true
 *     responses:
 *       201:
 *         description: Item saved successfully
 *       401:
 *         description: Login required
 *       500:
 *         description: Failed to save item
 */

// POST: Save a new item (Login required)
router.post("/", authenticateToken, async (req, res) => {
  try {
    const itemRepository = AppDataSource.getRepository(Item);

    const {
      name,
      status,
      category,
      description,
      location,
      date_lost_or_found,
      image_url,
    } = req.body;

    const item = itemRepository.create({
      name,
      status,
      category,
      description,
      location,
      date_lost_or_found,
      image_url,
      user_id: req.user.id,
    });

    const savedItem = await itemRepository.save(item);

    res.status(201).json(savedItem);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to save item",
    });
  }
});

/**
 * @swagger
 * /api/items/{id}:
 *   put:
 *     summary: Update an item (Owner only)
 *     tags: [Items]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Item ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [Lost, Found]
 *               category:
 *                 type: string
 *               description:
 *                 type: string
 *               location:
 *                 type: string
 *               date_lost_or_found:
 *                 type: string
 *                 format: date
 *               image_url:
 *                 type: string
 *                 nullable: true
 *     responses:
 *       200:
 *         description: Item updated successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Not the item owner
 *       404:
 *         description: Item not found
 *       500:
 *         description: Failed to update item
 */

// PUT: Update an item (Owner only)
router.put("/:id", authenticateToken, async (req, res) => {
  try {
    const itemRepository = AppDataSource.getRepository(Item);

    const item = await itemRepository.findOneBy({
      id: Number(req.params.id),
    });

    if (!item) {
      return res.status(404).json({
        message: "Item not found",
      });
    }

    if (item.user_id !== req.user.id) {
      return res.status(403).json({
        message: "You cannot edit someone else's report",
      });
    }

    const {
      name,
      status,
      category,
      description,
      location,
      date_lost_or_found,
      image_url,
    } = req.body;

    Object.assign(item, {
      name,
      status,
      category,
      description,
      location,
      date_lost_or_found,
      image_url,
    });

    const updatedItem = await itemRepository.save(item);

    res.status(200).json({
      message: "Item updated successfully",
      item: updatedItem,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to update item",
    });
  }
});

/**
 * @swagger
 * /api/items/{id}:
 *   delete:
 *     summary: Delete an item (Owner only)
 *     tags: [Items]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Item ID
 *     responses:
 *       200:
 *         description: Item deleted successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Not the item owner
 *       404:
 *         description: Item not found
 *       500:
 *         description: Failed to delete item
 */

// DELETE: Delete an item (Owner only)
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const itemRepository = AppDataSource.getRepository(Item);

    const item = await itemRepository.findOneBy({
      id: Number(req.params.id),
    });

    if (!item) {
      return res.status(404).json({
        message: "Item not found",
      });
    }

    if (item.user_id !== req.user.id) {
      return res.status(403).json({
        message: "You cannot delete someone else's report",
      });
    }

    await itemRepository.remove(item);

    res.status(200).json({
      message: "Item deleted successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to delete item",
    });
  }
});

module.exports = router;
