using Microsoft.EntityFrameworkCore;
using WebAPI.Data;
using WebAPI.DTOs.Payments;
using WebAPI.Models;
using WebAPI.Models.Enums;
using WebAPI.Services.Interfaces;

namespace WebAPI.Services;

public class PaymentService : IPaymentService
{
    private readonly AppDbContext _context;

    public PaymentService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<PaymentDto>> GetAllAsync()
    {
        return await _context.Payments
            .AsNoTracking()
            .Include(p => p.Order)
            .Select(p => MapToDto(p))
            .ToListAsync();
    }

    public async Task<PaymentDto?> GetByIdAsync(
    int id,
    string? userId = null)
    {
        var query = _context.Payments
            .AsNoTracking()
            .Include(p => p.Order)
            .Where(p => p.PaymentId == id);

        if (userId is not null)
        {
            query = query.Where(p => p.Order.UserId == userId);
        }

        var payment = await query.FirstOrDefaultAsync();

        return payment is null ? null : MapToDto(payment);
    }

    public async Task<PaymentDto?> GetByOrderIdAsync(
    int orderId,
    string? userId = null)
    {
        var query = _context.Payments
            .AsNoTracking()
            .Include(p => p.Order)
            .Where(p => p.OrderId == orderId);

        if (userId is not null)
        {
            query = query.Where(p => p.Order.UserId == userId);
        }

        var payment = await query.FirstOrDefaultAsync();

        return payment is null ? null : MapToDto(payment);
    }

    public async Task<PaymentDto?> CreateAsync(
        CreatePaymentDto dto,
        string? userId = null)
    {
        var order = await _context.Orders
    .FirstOrDefaultAsync(o => o.OrderId == dto.OrderId);

        if (order is null)
        {
            return null;
        }

        if (userId is not null && order.UserId != userId)
        {
            return null;
        }

        // Prevent duplicate payments for the same order.
        var existingPayment = await _context.Payments
            .AnyAsync(p => p.OrderId == dto.OrderId);

        if (existingPayment)
        {
            return null;
        }

        if (order.Status == OrderStatus.Cancelled)
        {
            return null;
        }

        var payment = new Payment
        {
            OrderId = order.OrderId,
            Amount = order.TotalAmount,
            Method = dto.Method,
            Status = PaymentStatus.Pending,
            ReferenceNumber = dto.ReferenceNumber?.Trim()
        };

        _context.Payments.Add(payment);

        await _context.SaveChangesAsync();

        return await GetByIdAsync(payment.PaymentId);
    }

    public async Task<bool> UpdateStatusAsync(
     int id,
     UpdatePaymentStatusDto dto)
    {
        var payment = await _context.Payments
            .FirstOrDefaultAsync(p => p.PaymentId == id);

        if (payment is null)
        {
            return false;
        }

        if (!Enum.IsDefined(dto.Status))
        {
            return false;
        }

        if (payment.Status == dto.Status)
        {
            return true;
        }

        var isValidTransition = payment.Status switch
        {
            PaymentStatus.Pending =>
                dto.Status == PaymentStatus.Paid ||
                dto.Status == PaymentStatus.Failed,

            PaymentStatus.Failed =>
                dto.Status == PaymentStatus.Pending,

            PaymentStatus.Paid =>
                dto.Status == PaymentStatus.Refunded,

            PaymentStatus.Refunded => false,

            _ => false
        };

        if (!isValidTransition)
        {
            return false;
        }

        payment.Status = dto.Status;

        if (dto.Status == PaymentStatus.Paid)
        {
            payment.PaidDate = DateTime.UtcNow;
        }

        await _context.SaveChangesAsync();

        return true;
    }

    private static PaymentDto MapToDto(Payment payment)
    {
        return new PaymentDto
        {
            PaymentId = payment.PaymentId,
            OrderId = payment.OrderId,
            OrderNumber = payment.Order.OrderNumber,
            Amount = payment.Amount,
            Method = payment.Method,
            Status = payment.Status,
            ReferenceNumber = payment.ReferenceNumber,
            PaidDate = payment.PaidDate,
            CreatedDate = payment.CreatedDate
        };
    }
}