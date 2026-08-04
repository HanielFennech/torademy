import { createRepository } from './factory';

class AuthorsRepository {
  constructor() {
    this.repository = createRepository('authors');
  }

  async getAll() {
    return this.repository.findAll();
  }

  async getById(id) {
    return this.repository.findById(id);
  }

  async create(author) {
    return this.repository.create({
      name: author.name,
      description: author.description,
      photo_url: author.photo_url
    });
  }

  async update(id, author) {
    return this.repository.update(id, {
      name: author.name,
      description: author.description,
      photo_url: author.photo_url
    });
  }

  async delete(id) {
    return this.repository.delete(id);
  }
}

export const authorsRepository = new AuthorsRepository();