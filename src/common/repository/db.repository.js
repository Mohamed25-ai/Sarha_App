export const create = async ({ model, data = [], options = {} } = {}) => {
    return await model.create([data], options)
};

export const createOne = async ({ model, data, options = {} } = {}) => {
    const [dat] = await model.create([data], options) || [];
    return dat;
};



export const findOne = async ({ model, filter = {}, options = {}, select = '' } = {}) => {
    const doc = model.findOne(filter).select(select || "");
    if (options?.populate) {
        doc.populate(options.populate);
    }
    if (options?.lean) {
        doc.lean(options.lean);
    }
    return await doc.exec();
};
export const findById = async ({ model, id, options = {}, select = '' } = {}) => {
    const doc = model.findById(id).select(select || "");
    if (options?.populate) {
        doc.populate(options.populate);
    }
    if (options?.lean) {
        doc.lean(options.lean);
    }
    return await doc.exec();
};

export const find = async ({
    model,
    filter,
    options,
    select
} = {}) => {
    const doc = model.find(filter || {}).select(select || "");
    if (options?.populate) {
        doc.populate(options.populate);
    }
    if (options?.skip) {
        doc.skip(options.skip);
    }

    if (options?.limit) {
        doc.limit(options.limit);
    }

    if (options?.lean) {
        doc.lean(options.lean);
    }
    return await doc.exec();
};

export const paginate = async ({
    filter = {},
    options = {},
    select,
    page = "all",
    size = 5,
    model

} = {}) => {
    let docsCount = undefined;
    let pages = undefined;
    let hasNext=false;
    let hasPrevious=false
    if (page !== "all") {
        page = Math.floor(page < 1 ? 1 : page);
        options.limit = Math.floor(size < 1 || !size ? 5 : size);
        options.skip = (page - 1) * options.limit;

        docsCount = await model.countDocuments(filter);
        pages = Math.ceil(docsCount / options.limit);
        hasNext = page < pages;
        hasPrevious = page > 1 && page<=pages;
    }
    const result = await find({ model, filter, select, options });
    return {
        docsCount,
        limit: options.limit,
        pages,
        currentPage: page !== "all" ? page : undefined,
        hasNext,
        hasPrevious,
        result,
    };
};
export const deleteOne = async ({
    filter,
    model
}) => {
    return await model.deleteOne(filter || {});
}
export const updateOne = async ({ model, filter, fields, options } = {}) => {
    if (Array.isArray(fields)) {
        update.push({
            $set: {
                __v: { $add: ["$__v", 1] },
            },
        });
        return await model.updateOne(filter || {}, fields, { ...options, runValidators: true, updatePipeline: true });
    }

    return await model.updateOne(
        filter || {},
        { ...fields, $inc: { __v: 1 } },
        options
    );
}

export const findByIdAndUpdate = async ({ model, id, fields, options = {}, select = '' } = {}) => {
    return await model.findByIdAndUpdate(id,
        {
            ...fields,
            $inc: { __V: 1 }
        }, options
    )
        .select(select || "");
};