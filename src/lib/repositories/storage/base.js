import { readStorage, writeStorage } from '../../db/storage';

export class StorageRepository {
  constructor(collectionName) {
    this.collectionName = collectionName;
  }

  async findAll() {
    const data = readStorage();
    return data[this.collectionName] || [];
  }

  async findById(id) {
    const data = readStorage();
    return data[this.collectionName]?.find(item => item.id === id);
  }

  async create(data) {
    const id = crypto.randomUUID();
    const newItem = { id, ...data, createdAt: new Date().toISOString() };
    
    const storageData = readStorage();
    storageData[this.collectionName] = [
      ...(storageData[this.collectionName] || []),
      newItem
    ];
    
    await writeStorage(storageData);
    return newItem;
  }

  async update(id, data) {
    const storageData = readStorage();
    const items = storageData[this.collectionName] || [];
    const index = items.findIndex(item => item.id === id);
    
    if (index === -1) {
      throw new Error('Item not found');
    }

    const updatedItem = {
      ...items[index],
      ...data,
      updatedAt: new Date().toISOString()
    };

    items[index] = updatedItem;
    storageData[this.collectionName] = items;
    
    await writeStorage(storageData);
    return updatedItem;
  }

  async delete(id) {
    const storageData = readStorage();
    const items = storageData[this.collectionName] || [];
    
    storageData[this.collectionName] = items.filter(item => item.id !== id);
    await writeStorage(storageData);
    
    return true;
  }
}