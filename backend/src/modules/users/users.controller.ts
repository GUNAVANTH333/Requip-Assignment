import type { RequestHandler } from 'express';
import * as usersService from './users.service';
import type { CreateUserInput, UpdateUserInput, ListUsersQuery } from './users.schema';

// Controllers stay thin: read validated input (from res.locals) + the actor
// (from the JWT), delegate to the service, shape the HTTP response.
// No business logic here.

export const create: RequestHandler = async (req, res) => {
  const input = res.locals.body as CreateUserInput;
  const actor = req.user?.sub ?? 'system';
  const user = await usersService.createUser(input, actor);
  res.status(201).json(user);
};

export const list: RequestHandler = async (_req, res) => {
  const query = res.locals.query as ListUsersQuery;
  const result = await usersService.listUsers(query);
  res.json(result);
};

export const getOne: RequestHandler = async (_req, res) => {
  const { id } = res.locals.params as { id: string };
  const user = await usersService.getUserById(id);
  res.json(user);
};

export const update: RequestHandler = async (req, res) => {
  const { id } = res.locals.params as { id: string };
  const input = res.locals.body as UpdateUserInput;
  const actor = req.user?.sub ?? 'system';
  const user = await usersService.updateUser(id, input, actor);
  res.json(user);
};

export const remove: RequestHandler = async (req, res) => {
  const { id } = res.locals.params as { id: string };
  const actor = req.user?.sub ?? 'system';
  await usersService.softDeleteUser(id, actor);
  res.status(204).send();
};
