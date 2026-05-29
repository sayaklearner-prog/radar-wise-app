import { toast } from 'sonner';

export const vr = {
  success: (msg, opts) => toast.success(msg, opts),
  error: (msg, opts) => toast.error(msg, opts),
  warning: (msg, opts) => toast.warning(msg, opts),
  info: (msg, opts) => toast.info(msg, opts),
  message: (msg, opts) => {
    if (opts && opts.description) {
      toast(msg, { description: opts.description });
    } else {
      toast(msg);
    }
  },
  dismiss: (id) => toast.dismiss(id)
};

export default vr;
