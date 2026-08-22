import { FilterQuery, Model, UpdateQuery } from "mongoose";

type Filter = FilterQuery<unknown>;

export interface RepositoryConfig {
  excludeRetired?: boolean;
  findOneSort?: Record<string, 1 | -1>;
  findLastOneSort?: Record<string, 1 | -1>;
}

function wrapError(err: unknown): never {
  const message = err instanceof Error ? err.message : String(err);
  throw new Error(message);
}

export function createRepository<T>(
  model: Model<T>,
  config: RepositoryConfig = {}
) {
  const applyRetiredFilter = (filter: Filter): Filter =>
    config.excludeRetired ? { ...filter, retired: false } : filter;

  return {
    create: async (props: Filter) => {
      try {
        return await model.create(props);
      } catch (err) {
        console.log(err);
        wrapError(err);
      }
    },

    findById: async ({ id }: { id: string }) => {
      try {
        return await model.findById(id);
      } catch (err) {
        wrapError(err);
      }
    },

    findOne: async (filter: Filter) => {
      try {
        let query = model.findOne(applyRetiredFilter(filter));
        if (config.findOneSort) {
          query = query.sort(config.findOneSort);
        }
        return await query;
      } catch (err) {
        wrapError(err);
      }
    },

    findLastOne: async (filter: Filter) => {
      try {
        const sort = config.findLastOneSort ?? { updatedAt: -1 };
        return await model.findOne(filter).sort(sort);
      } catch (err) {
        wrapError(err);
      }
    },

    find: async (filter: Filter) => {
      try {
        return await model.find(filter);
      } catch (err) {
        wrapError(err);
      }
    },

    findAndSort: async (filter: Filter) => {
      try {
        return await model.find(filter).sort({ retired: 1, nonce: 1 }).exec();
      } catch (err) {
        wrapError(err);
      }
    },

    updateOne: async (props: Filter & { id: string }) => {
      try {
        const { id, ...rest } = props;
        return await model.findByIdAndUpdate(id, rest);
      } catch (err) {
        wrapError(err);
      }
    },

    findAndUpdateOne: async (filter: Filter, props: UpdateQuery<T>) => {
      try {
        return await model.findOneAndUpdate(filter, props);
      } catch (err) {
        wrapError(err);
      }
    },

    updateMany: async (filter: Filter, props: UpdateQuery<T>) => {
      try {
        return await model.updateMany(filter, { $set: props });
      } catch (err) {
        wrapError(err);
      }
    },

    findOneAndUpdate: async ({
      filter,
      data,
    }: {
      filter: Filter;
      data: UpdateQuery<T>;
    }) => {
      try {
        return await model.findOneAndUpdate(
          filter,
          { $set: data },
          { new: true }
        );
      } catch (err) {
        wrapError(err);
      }
    },

    deleteOne: async (filter: Filter) => {
      try {
        return await model.findOneAndDelete(filter);
      } catch (err) {
        wrapError(err);
      }
    },
  };
}
